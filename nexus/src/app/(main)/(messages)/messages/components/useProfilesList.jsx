'use client'
import { useState, useEffect } from "react";
import { createClient } from '@/utils/supabase/client';

export function useProfilesList({ fetchDelay = 0 } = {}) {
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = 10; // Number of items per page, adjust as necessary

  const loadProfiles = async (currentOffset) => {
    try {
      setIsLoading(true);

      if (currentOffset > 0) {
        // Delay to simulate network latency
        await new Promise((resolve) => setTimeout(resolve, fetchDelay));
      }

      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error(userError);
        throw userError;
      }

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, aboutme, avatar_url")
        .range(currentOffset, currentOffset + limit - 1)
        .not("id", "eq", user.id); // Exclude the current user's profile

      if (profileError) {
        console.error(profileError);
        throw profileError;
      }

      // Filter out profiles with username 'NULL'
      // console.log('The current profile id is:', user.id);
      let filteredData = profileData.filter((profile) => profile.id !== user.id && profile.username !== 'NULL');

      function getIDS(data) { // Get the IDS of the recipients
        let ids = [];
        // Check if msg_list is an array
        if (Array.isArray(data.msg_list)) {
          // Iterate over the array of objects
          data.msg_list.forEach((msg) => {
            // Extract the keys from the object
            const userIds = Object.keys(msg);
            userIds.forEach(userId => {
              console.log("User ID: " + userId);
              ids.push(userId);
            });
          });
        } else {
          console.warn("msg_list is not an array:", data.msg_list);
        }
        return ids;
      }
      const { data, error } = await supabase
        .from('messages_list')
        .select('*')
        .eq('id', user.id);
      
      if (error) {
        console.error(error);
        throw error;
      }

      if (data !== null && data.length > 0) {
        // const user_ids = data.map((message) => message.recipient_id);
        const user_ids = getIDS(data[0]);
        // console.log('User_ids are: ' + user_ids);

        // Debugging: Log the user_ids before filtering
        console.log('User IDs to filter out:', user_ids);

        filteredData = filteredData.filter((profile) => {
          const isExcluded = user_ids.includes(profile.id);
          // Debugging: Log each profile being checked
          console.log(`Checking profile ID: ${profile.id}, Excluded: ${isExcluded}`);
          return !isExcluded;
        });
      }

      // Append new results to existing ones, ensuring no duplicates
      setItems(prevItems => [...prevItems, ...filteredData.filter(item => !prevItems.some(prevItem => prevItem.id === item.id))]);

      // Check if there are more profiles to fetch
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .not("id", "eq", user.id); // Exclude the current user's profile from the count

      if (count !== null) {
        setHasMore(currentOffset + limit < count);
      }

    } catch (error) {
      if (error.name === "AbortError") {
        console.log("Fetch aborted");
      } else {
        console.error("There was an error with the fetch operation:", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles(offset);
  }, [offset]);

  const onLoadMore = () => {
    setOffset(prevOffset => prevOffset + limit);
  };

  return {
    items,
    hasMore,
    isLoading,
    onLoadMore,
  };
}
