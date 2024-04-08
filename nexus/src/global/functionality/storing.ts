import { FormEvent } from "react";

export function handleClear(){
  // Check if localStorage is supported in the current browser
  if (typeof localStorage !== 'undefined') {
    // Remove the 'userData' item from localStorage
    localStorage.removeItem('userData');
    console.log('userData has been cleared from localStorage.');
  } else {
    console.log('localStorage is not supported in this browser.');
  }
}

export function handleSave( email: string, userName: string) {
    if (typeof window !== "undefined" && window.localStorage) {
    //   localStorage.setItem("username", username);
    //   localStorage.setItem("email", "12345");
      localStorage.setItem("userData", JSON.stringify({ email: {email}, username: {userName} }));
  
    //   let username = localStorage.getItem("username");
    //   let userId = localStorage.getItem("userId");
    //   let userData = JSON.parse(localStorage.getItem("userData")!);
    //   let keys: string[] = [];
    //   for (let i = 0; i < localStorage.length; i++) {
    //     keys.push(localStorage.key(i)!);
    //   }
    }
}

export function handleLoad() {
    if (typeof window !== "undefined" && window.localStorage) {
      let userData = JSON.parse(localStorage.getItem("userData")!);
      return userData;
    }
}

export function handleSpecificLoad (choice: string) {
    if (typeof window !== "undefined" && window.localStorage) {
      let data = localStorage.getItem("userData");
      try{
        if(choice === "email") {
          const userEmail = data ? JSON.parse(data) : null;
          const emailObject = userEmail.email;
          if(emailObject) {
            console.log("Email object found in userData." + emailObject.email)
            return emailObject.email;
          } else {
            console.log("Email object not found in userData.");
          }
        }
        if(choice === "username") {
          const usersname = data ? JSON.parse(data) : null;
          const userObject = usersname.username;
          if(userObject) {
            console.log("Email object found in userData." + userObject.userName)
            return userObject.userName;
          } else {
            console.log("Email object not found in userData.");
          }
        }
      } catch (error) {
        console.error("Error parsing userData:", error);
      }
      // return data;
    } else {
      console.log("userData not found in localStorage.");
    }
}