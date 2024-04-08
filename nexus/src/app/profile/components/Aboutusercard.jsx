'use client'
import { getProfileData } from '@/global/functionality/getdata';
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AboutUserCard({user, pfp}) {
    const [about, setAbout] = useState("...");

    const [interests, setInterests] = useState("...")
    
    const [prfl, setPrfl] = useState("https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg");
    useEffect(() => {{
        const fetchData = async () => {
            try {
                const data = await getProfileData({ searchParam: user, param: 'aboutme' });
                setAbout(data);

                const data2 = await getProfileData({ searchParam: user, param: 'interests' });
                setInterests(data2);
            } catch (error) {
                console.error('Error fetching user bio:', error);
            }
        }
        const fetchImage = async () => {
          try {
              const response = await axios.get(`/api/getprflimg?username=${user}`, {
                  responseType: 'arraybuffer'
              });
    
              if (response.status !== 200) {
                  throw new Error('Error fetching image');
              }
    
              // Convert array buffer to blob
              const blob = new Blob([Buffer.from(response.data)], { type: 'image/jpeg' });
              // Create object URL from blob
              const imageUrl = URL.createObjectURL(blob);
    
              // Set the image URL
              setPrfl(imageUrl);
              alert("Image URL set: " + imageUrl);
    
            } catch (error) {
                console.error('Error fetching image:', error);
            }
        };
        fetchImage();
        fetchData();
    }}, [])
    // let aboutme = await getProfileData({ searchParam: user, param: 'aboutme' });
    
    // console.log(aboutme)
    return(
            <div className="flex flex-col space-y-4 w-fit h-max ">
                <div className="w-fit h-max ">
                  <img className="w-auto h-auto rounded-full" alt={`${user}'s profile picture`} src={prfl} />
                </div>

                <div className="flex flex-col space-y w-fit h-max ">
                  <div>
                    <h1 className="text-2xl font-bold mb-2">@{user}</h1>
                  </div>
                  
                  <div>
                    <h1 className="text-xl font-semibold">About</h1>
                    <p className="text-lg">{about}</p>
                  </div>
                  
                  <div>
                    <h1 className="text-xl font-semibold">Interests</h1>
                    <p className="text-lg">{interests}</p>
                  </div>

                  

                </div>

            </div>
    )
}