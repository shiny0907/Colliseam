"use server"
import { createClient } from "@/utils/supabase/server"
import { Database } from "@/lib/types/supabase"

/**
 * Core user metrics types that the system tracks
 */
export type MetricType = 
  | 'profile_setup'   // Basic profile data collected during setup
  | 'skills'          // User's technical skills
  | 'interests'       // Content topics user is interested in
  | 'role'            // Professional role (developer, designer, etc.)
  | 'behavior'        // User behavior patterns (views, clicks, time spent)
  | 'content_preferences' // Preferred content types, formats
  | 'interaction_history' // History of posts viewed, comments made
  | 'search_history'  // Search terms and patterns
  | 'project_affinity'; // Types of projects user engages with

/**
 * Collect and store user metrics
 * @param userId The user's ID
 * @param metricType The type of metric to store
 * @param metricValue The value of the metric (as JSON)
 * @returns The ID of the created/updated metric entry
 */
export async function trackUserMetric(
  userId: string,
  metricType: MetricType,
  metricValue: any
) {
  const supabase = await createClient()
  
  try {
    // Check if this metric type already exists for this user
    const { data: existingMetric } = await supabase
      .from('user_data_points')
      .select('id')
      .eq('user_id', userId)
      .eq('metric_type', metricType)
      .maybeSingle()
    
    if (existingMetric) {
      // Update existing metric
      const { error, data } = await supabase
        .from('user_data_points')
        .update({
          metric_value: metricValue,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingMetric.id)
        .select('id')
        .single()
      
      if (error) throw error
      return data.id
    } else {
      // Create new metric
      const { error, data } = await supabase
        .from('user_data_points')
        .insert({
          user_id: userId,
          metric_type: metricType,
          metric_value: metricValue,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select('id')
        .single()
        
      if (error) throw error
      return data.id
    }
  } catch (error) {
    console.error('Error tracking user metric:', error)
    throw error
  }
}

/**
 * Get all metrics for a user
 * @param userId The user's ID
 * @returns Object containing all user metrics
 */
export async function getUserAllMetrics(userId: string) {
  const supabase = await createClient()
  
  try {
    const { data, error } = await supabase
      .from('user_data_points')
      .select('*')
      .eq('user_id', userId)
    
    if (error) throw error
    
    // Transform to a more usable format
    const metricsObj: Record<string, any> = {}
    data?.forEach((item: { metric_type: string; metric_value: any }) => {
      metricsObj[item.metric_type] = item.metric_value
    })
    
    return metricsObj
  } catch (error) {
    console.error('Error getting user metrics:', error)
    throw error
  }
}

/**
 * Get a specific metric for a user
 * @param userId The user's ID
 * @param metricType The type of metric to retrieve
 * @returns The metric value, or null if not found
 */
export async function getUserMetric(userId: string, metricType: MetricType) {
  const supabase = await createClient()
  
  try {
    const { data, error } = await supabase
      .from('user_data_points')
      .select('metric_value')
      .eq('user_id', userId)
      .eq('metric_type', metricType)
      .maybeSingle()
    
    if (error) throw error
    return data ? data.metric_value : null
  } catch (error) {
    console.error('Error getting user metric:', error)
    throw error
  }
}

/**
 * Store metrics collected during user setup
 * @param userId The user's ID
 * @param setupData The setup data collected from the user
 */
export async function storeUserSetupMetrics(userId: string, setupData: {
  role: string;
  roleType: string;
  skills: string[];
  tags: string[];
  projectPurpose: string;
  developerYears?: number;
  designerYears?: number;
  projects?: any[];
}) {
  try {
    // Store role information
    await trackUserMetric(userId, 'role', {
      primary: setupData.role,
      specialty: setupData.roleType,
      years_experience: setupData.role === 'Developer' 
        ? setupData.developerYears 
        : setupData.role === 'Designer' 
          ? setupData.designerYears 
          : 0
    })
    
    // Store skills
    await trackUserMetric(userId, 'skills', setupData.skills)
    
    // Store interests (tags)
    await trackUserMetric(userId, 'interests', setupData.tags)
    
    // Store project purpose/affinity
    await trackUserMetric(userId, 'project_affinity', {
      purpose: setupData.projectPurpose,
      selected_projects: setupData.projects || []
    })
    
    // Store a summary profile setup metric 
    await trackUserMetric(userId, 'profile_setup', {
      completed: true,
      completed_at: new Date().toISOString(),
      setup_data: {
        role: setupData.role,
        role_type: setupData.roleType,
        skills_count: setupData.skills.length,
        tags_count: setupData.tags.length,
        project_purpose: setupData.projectPurpose
      }
    })
    
    return true
  } catch (error) {
    console.error('Error storing user setup metrics:', error)
    throw error
  }
}

/**
 * Get personalized content recommendations for a user
 * @param userId The user's ID
 * @param contentType The type of content to recommend (posts, projects, etc.)
 * @returns An array of recommended content IDs
 */
export async function getPersonalizedRecommendations(
  userId: string, 
  contentType: 'posts' | 'projects' | 'people' = 'posts'
) {
  const supabase = await createClient()
  
  try {
    // Get the user's metrics to inform recommendations
    const metrics = await getUserAllMetrics(userId)
    
    // For now, we'll simulate a recommendation service
    // In a real system, you'd use a more sophisticated algorithm
    // This could call an AI service, a recommendation system, etc.
    
    // Apply personalization based on available metrics
    if (contentType === 'posts' && metrics.interests) {
      // If we have user interests, prioritize content with matching tags
      const interests = metrics.interests
      
      // Simulating a query that would prioritize posts with matching tags
      // This is a simplified version - a real system would be more sophisticated
      // You might want to use a stored procedure or a dedicated recommendation service
      const { data } = await supabase
        .from('posts')
        .select('*, post_tags(*)')
        .order('created_at', { ascending: false })
        .limit(20)
      
      // Add a relevance score for each post based on matching tags
      // This is just a simulation - real scoring would be more complex
      const scoredPosts = data?.map((post: any) => {
        const tags = post.post_tags?.map((pt: any) => pt.tag_id) || []
        const matchingTags = tags.filter((tag: any) => interests.includes(tag))
        return {
          ...post,
          relevance_score: matchingTags.length
        }
      }) || []
      
      // Sort by relevance score and return
      return scoredPosts.sort((a: any, b: any) => b.relevance_score - a.relevance_score)
    }
    
    // Default fallback - just return recent content
    const { data, error } = await supabase
      .from(contentType as 'profiles' | 'users' | 'projects' | 'posts' | 'chats' | 'chat_messages' | 'project_channels' | 'project_discussions' | 'comments' | 'kanban_board' | 'user_follows')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
    
    if (error) throw error
    return data
  } catch (error) {
    console.error('Error getting personalized recommendations:', error)
    throw error
  }
}

/**
 * Track user behavior for enhanced personalization
 * @param userId The user's ID
 * @param actionType The type of action performed
 * @param actionDetails Additional details about the action
 */
export async function trackUserBehavior(
  userId: string,
  actionType: 'view' | 'click' | 'search' | 'engage' | 'time_spent',
  actionDetails: {
    contentId?: string;
    contentType?: string;
    searchTerm?: string;
    timeMs?: number;
    metadata?: Record<string, any>;
  }
) {
  const supabase = await createClient()
  
  try {
    // Get existing behavior data
    const { data, error } = await supabase
      .from('user_data_points')
      .select('id, metric_value')
      .eq('user_id', userId)
      .eq('metric_type', 'behavior')
      .maybeSingle()
    
    const timestamp = new Date().toISOString()
    const newAction = {
      timestamp,
      actionType,
      ...actionDetails
    }
    
    if (data) {
      // Update existing record
      const existingBehavior = data.metric_value as { actions: any[] } | any
      let updatedBehavior
      
      if (Array.isArray(existingBehavior.actions)) {
        // Add to existing array, keeping only the last 100 actions
        updatedBehavior = {
          actions: [newAction, ...existingBehavior.actions].slice(0, 100)
        }
      } else {
        // Create new array
        updatedBehavior = {
          actions: [newAction]
        }
      }
      
      await supabase
        .from('user_data_points')
        .update({
          metric_value: updatedBehavior,
          updated_at: timestamp
        })
        .eq('id', data.id)
        
    } else {
      // Create new behavior record
      await supabase
        .from('user_data_points')
        .insert({
          user_id: userId,
          metric_type: 'behavior',
          metric_value: {
            actions: [newAction]
          },
          created_at: timestamp,
          updated_at: timestamp
        })
    }
    
    return true
  } catch (error) {
    console.error('Error tracking user behavior:', error)
    // Don't throw here to prevent normal app flow from being interrupted
    return false
  }
}
