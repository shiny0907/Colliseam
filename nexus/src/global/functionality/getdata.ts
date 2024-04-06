export async function getProfileData({ searchParam , param }: { searchParam: string; param: string }) {
    // searchParam = username or email
    // param = what you want to get from the profile
    console.log("getProfileData called from /global/functionality/getdata.ts")
    console.log("SearchParam:", searchParam, "Param:", param)
    if (searchParam === '' || param === '') {
        console.error("Search parameter or parameter is missing");
        return null; // or throw an error
    } else {
        try {
            const profileInfo = await fetch(`/api/profiledata?ident=${searchParam}`).then(res => res.json());
            console.log("Data:", profileInfo);
            const profileObject = profileInfo.result.rows[0];

            if (param === "username") {
                return profileObject.username;
            } else if (param === "email") {
                return profileObject.email;
            } else if (param === "aboutme") {
                return profileObject.aboutme;
            } else if (param === "interests") {
                return profileObject.interests;
            } else if (param === "achievements") {
                return profileObject.achievements;
            } else if (param === "coursestaking" || param === "coursestaken") {
                return profileObject.coursestaking;
            } else {
                console.log("Parameter does not exist in the profile data");
                return null; // or throw an error
            }
        } catch (error) {
            console.error("Error parsing profileData:", error);
            return null; // or throw an error
        }
    }
}


export async function userExists({ searchParam }: { searchParam: string }) {
    // searchParam = username or email
    // param = what you want to get from the profile
    console.log("SearchParam:", searchParam);
    if (searchParam === '') {
        console.error("Search parameter is missing");
        return false; // or throw an error
    } else {
        try {
            const profileInfo = await fetch(`/api/profiledata?ident=${searchParam}`).then(res => res.json());
            console.log("Data:", profileInfo);
            const profileObject = profileInfo.result.rows[0];
            // Check if profileObject exists
            if (profileObject) {
                // User exists
                return true;
            } else {
                // User does not exist
                return false;
            }
        } catch (error) {
            console.error("Error parsing profileData:", error);
            return false; // or throw an error
        }
    }
}