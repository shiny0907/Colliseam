"use server"
import { supabase } from "@/utils/supabase/superclient"
import { createClient } from "@/utils/supabase/server"


export async function replyToMessage(messageID, senderID, recipientID) {
    try {
        // const supabase = createClient();
        {/*
            replyingTo column:
                {
                    id: messageID
                    senderID: senderID (from the message)
                    recipientID: recipientID (id of the person you're replying to)
                }
        */}

        const { error } = await supabase
            .from("messages")
            .update({
                replyingTo: {
                    id: messageID,
                    senderID: senderID,
                    recipientID: recipientID
                }
            })
            .eq("id", messageID);
        if (error) {
            console.log("Error in replyToMessage:", error);
            throw error;
        }

    } catch (error) {
        console.log("Error in replyToMessage:", error);
    }
}

export async function replyToDiscussionMessage(messageTable, messageID, senderID, recipientID) {
    try {
        // const supabase = createClient();
        {/*
            replyingTo column:
                {
                    id: messageID
                    senderID: senderID (current user's id)
                    recipientID: recipientID (id of the person you're replying to)
                }
        */}

        const { error } = await supabase
            .from(`${messageTable}`)
            .update({
                replyingTo: {
                    id: messageID,
                    senderID: senderID,
                    recipientID: recipientID
                }
            })
            .eq("id", messageID);
        if (error) {
            console.log("Error in replyToMessage:", error);
            throw error;
        }

    } catch (error) {
        console.log("Error in replyToMessage:", error);
    }
}

export async function getMessageByID(messageID) {
    try {
        const { data, error } = await supabase
            .from("messages")
            .select("*")
            .eq("id", messageID)
            .single();
        if (error) {
            console.log("Error getting message by ID:", error.message);
            throw error;
        }
        return data;
    } catch (error) {
        console.log("Error getting message by ID:", error.message);
        return false;
    }
}

export async function getDiscussionMessageById(messageTable, messageID) {
    try {
        console.log("Starting getDiscussionMessageById with:", { messageTable, messageID });
        
        // Log the exact query we're about to make
        console.log("Executing query:", {
            table: messageTable,
            id: messageID
        });
        
        const { data, error } = await supabase
            .from(`${messageTable}`)
            .select("*") // Select all columns to see what we get back
            .eq("id", messageID)
            .single();
            
        if (error) {
            console.log("Error getting message by ID:", error.message);
            return null;
        }
        
        if (!data) {
            console.log("No data found for message ID:", messageID);
            return null;
        }
        
        console.log("Complete database response:", data);
        
        // Check if content exists
        if (!data.content) {
            console.log("No content field in data:", data);
            return null;
        }
        
        const content = data.content;
        console.log("Final content to return:", content);
        
        return content;
    } catch (error) {
        console.log("Error getting message by ID:", error.message);
        console.log("Full error:", error);
        return null;
    }
}