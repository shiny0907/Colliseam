"use server";
import { supabase } from "@/utils/supabase/superclient";
import { createClient } from "@/utils/supabase/server";

async function addMessageList(userID, recipientID) {
    try {
        const { error } = await supabase.rpc("append_to_message_list", {
            sender_id: userID.toString(),
            recipient_id: recipientID.toString(), // Ensure this is the correct type
        }); // Ensure the types match the expected RPC signature
        if (error) throw error;
        if (!error) {
            console.log("Message list updated successfully");
        }
    } catch (error) {
        console.log(error);
        throw error;
    }
}

async function createMessageList(userID, recipientID) {
    try {
        const { error } = await supabase.rpc("insert_message_list", {
            sender_id: userID.toString(),
            recipient_id: recipientID.toString(),
        });
        if (error) throw error;
        if (!error) {
            console.log("Message list updated successfully");
        }
    } catch (error) {
        console.log("Error occured while calling rpc function insert_message_list:", error);
    }
}

async function checkMessagesList(userID) {
    try {
        const { data: messageInfos, error } = await supabase.from("messages_list").select("id");
        if (error) {
            throw error;
        }

        const hasMessageList = messageInfos.some((messageInfo) => messageInfo.id === userID);
        console.log(hasMessageList ? "User has message list" : "User does not have message list");
        return hasMessageList;
    } catch (error) {
        console.log("Error occured while fetching data:", error);
    }
}

export async function messageRegularUser(username) {
    try {
        console.log("Username gotten from messageRegularUser function:", username);
        const { data: profileData, error: profileError } = await supabase.from("profiles").select("id").eq("username", username);
        if (profileError) throw profileError;
        // let listExists = checkMessagesList(user.id);
        const supabase2 = createClient();
        const {
            data: { user },
            error: userError,
        } = await supabase2.auth.getUser();
        if (userError) throw userError;
        console.log("UserID from findUsersModal", user?.id);
        console.log("ProfileData UserID from findUsersModal", profileData[0].id);

        if ((await checkMessagesList(profileData[0].id)) === false) {
            // Creating a new message list for the recipient because they haven't made one yet.
            console.log("Creating a new message list for the recipient because they haven't made one yet.");

            await createMessageList(profileData[0].id, user.id);
            return true;
        } else if ((await checkMessagesList(profileData[0].id)) === true) {
            // Adding the user to the recipient's message list
            console.log("Adding the user to the recipient's message list");

            await addMessageList(profileData[0].id, user.id);
            return true;
        }

        if ((await checkMessagesList(user.id)) === false) {
            // Creating a new message list for the user because they haven't made one yet.
            console.log("Creating a new message list for the user because they haven't made one yet.");

            await createMessageList(user.id, profileData[0].id);
        } else if ((await checkMessagesList(user.id)) === true) {
            // Adding the recipient to the user's message list
            console.log("Adding the recipient to the user's message list");
            console.log("Add r to url");

            await addMessageList(user.id, profileData[0].id);
            return true;
        }

        return true;
    } catch (error) {
        console.log(error);
        return false;
    }
}

export async function replyToMessage(messageID, senderID, recipientID) {
    try {
        const { error } = await supabase
            .from("messages")
            .update({
                replyingTo: {
                    id: messageID,
                    senderID: senderID,
                    recipientID: recipientID,
                },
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
        {
            /*
            replyingTo column:
                {
                    id: messageID
                    senderID: senderID (current user's id)
                    recipientID: recipientID (id of the person you're replying to)
                }
        */
        }

        const { error } = await supabase
            .from(`${messageTable}`)
            .update({
                replyingTo: {
                    id: messageID,
                    senderID: senderID,
                    recipientID: recipientID,
                },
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

export async function createProjectMessageTable(tableName, projectName) {
    try {
      const { data, error } = await supabase.rpc("create_project_msg_table", {
        table_name: tableName.toString(),
      });
      console.log("New Message Table Created for", projectName, "With name of", tableName);
      if (error) throw error;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

export async function getMessageByID(messageID) {
    try {
        const { data, error } = await supabase.from("messages").select("*").eq("id", messageID).single();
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
            id: messageID,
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
