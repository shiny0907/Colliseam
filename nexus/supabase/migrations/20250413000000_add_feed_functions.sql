-- Create or replace function for retrieving a user feed
CREATE OR REPLACE FUNCTION get_user_feed(
  p_user_id TEXT,
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0,
  p_filter TEXT DEFAULT NULL,
  p_sort TEXT DEFAULT 'newest'
)
RETURNS TABLE (
  id TEXT,
  title TEXT,
  description TEXT,
  type TEXT,
  user_id TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  like_count BIGINT,
  comment_count BIGINT,
  bookmark_count BIGINT,
  has_liked BOOLEAN,
  has_bookmarked BOOLEAN,
  username TEXT,
  avatar_url TEXT,
  media_urls TEXT[]
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.title,
    p.description,
    p.type,
    p.user_id,
    p.created_at,
    p.updated_at,
    COALESCE((SELECT COUNT(*) FROM public.likes WHERE post_id = p.id), 0) as like_count,
    COALESCE((SELECT COUNT(*) FROM public.comments WHERE post_id = p.id), 0) as comment_count,
    COALESCE((SELECT COUNT(*) FROM public.bookmarks WHERE post_id = p.id), 0) as bookmark_count,
    EXISTS(SELECT 1 FROM public.likes WHERE post_id = p.id AND user_id = p_user_id) as has_liked,
    EXISTS(SELECT 1 FROM public.bookmarks WHERE post_id = p.id AND user_id = p_user_id) as has_bookmarked,
    prof.username,
    prof.avatar_url,
    ARRAY(
      SELECT m.url 
      FROM public.media m 
      WHERE m.post_id = p.id 
      ORDER BY m.created_at
    ) as media_urls
  FROM 
    public.posts p
  JOIN 
    public.profiles prof ON p.user_id = prof.id
  WHERE
    -- Filter condition if specified
    (p_filter IS NULL OR p.title ILIKE '%' || p_filter || '%' OR p.description ILIKE '%' || p_filter || '%')
  ORDER BY
    CASE 
      WHEN p_sort = 'newest' THEN p.created_at 
      WHEN p_sort = 'popular' THEN (SELECT COUNT(*) FROM public.likes WHERE post_id = p.id)
    END DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$;

-- Create or replace function for recommended posts
CREATE OR REPLACE FUNCTION get_recommended_posts(
  p_user_id TEXT,
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id TEXT,
  title TEXT,
  description TEXT,
  type TEXT,
  user_id TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  like_count BIGINT,
  comment_count BIGINT,
  username TEXT,
  avatar_url TEXT,
  similarity FLOAT
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- This function recommends posts based on user's previous interactions
  -- The "similarity" field represents a score based on liked post tags and other interactions
  RETURN QUERY
  WITH user_liked_tags AS (
    -- Get tags from posts the user has liked
    SELECT tag_id
    FROM public.post_tags pt
    JOIN public.likes l ON pt.post_id = l.post_id
    WHERE l.user_id = p_user_id
    GROUP BY tag_id
  ),
  tag_counts AS (
    -- Count occurrences of each tag to establish preferences
    SELECT tag_id, COUNT(*) as weight
    FROM user_liked_tags
    GROUP BY tag_id
  )
  SELECT 
    p.id,
    p.title,
    p.description,
    p.type,
    p.user_id,
    p.created_at,
    p.updated_at,
    COALESCE((SELECT COUNT(*) FROM public.likes WHERE post_id = p.id), 0) as like_count,
    COALESCE((SELECT COUNT(*) FROM public.comments WHERE post_id = p.id), 0) as comment_count,
    prof.username,
    prof.avatar_url,
    -- Calculate similarity based on tag matches
    COALESCE(SUM(tc.weight), 0)::FLOAT / 
      (NULLIF((SELECT COUNT(*) FROM public.post_tags WHERE post_id = p.id), 0) * 
       NULLIF((SELECT COUNT(*) FROM tag_counts), 0) + 0.1) as similarity
  FROM 
    public.posts p
  JOIN 
    public.profiles prof ON p.user_id = prof.id
  LEFT JOIN
    public.post_tags pt ON p.id = pt.post_id
  LEFT JOIN
    tag_counts tc ON pt.tag_id = tc.tag_id
  WHERE
    -- Exclude posts the user has already liked
    NOT EXISTS (SELECT 1 FROM public.likes WHERE post_id = p.id AND user_id = p_user_id)
    -- Exclude the user's own posts
    AND p.user_id <> p_user_id
  GROUP BY
    p.id, prof.username, prof.avatar_url
  ORDER BY
    -- Order by similarity, then recency as a tiebreaker
    similarity DESC, p.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$;

-- Create function for adding a post to a community
CREATE OR REPLACE FUNCTION add_post_to_community(
  p_community_id INTEGER,
  p_post_id TEXT
)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Update the community's list_posts JSON array to include the new post ID
  UPDATE public.communities
  SET list_posts = COALESCE(list_posts, '[]'::jsonb) || jsonb_build_object(
    'id', p_post_id,
    'added_at', now()
  )
  WHERE id = p_community_id;
END;
$$;
