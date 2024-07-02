import Image from 'next/image';
import Tag from '@/app/ui/components/Tag';
import ProjectMembers from '@/app/(main)/projects/components/ProjectMembersAvatars';

export default function ProjectCard({ name, owner, description, numMembers, userMembers, tags, image, payment }) {
  let memberUsernames = []
  if(numMembers.length >= 3)
    memberUsernames.slice(0, 3)
  return (
    <div className="flex flex-col space-y-1 text-white rounded-3xl w-max border-gray2 border-2">
      <div className='w-full max-w-[20rem]'>
        {image && (
          <Image 
            src={image}
            alt={name} 
            width={400} 
            height={400} 
            layout="responsive" 
            objectFit="contain" 
            className='rounded-t-3xl' 
          />
        )}
      </div>

      <div className='p-2 flex flex-col max-w-[20rem]'>
        <div className='flex flex-col'>
          <h1 className='text-xl font-bold text-white'>{name}</h1>
          <p className='text-base text-gray2 font-medium'>{owner}</p>
        </div>
        <div className='flex flex-col text-base'>
          <div className='flex flex-col space-y-1'>
            <p className='text-gray2'>{description}</p>
            <div className='flex flex-wrap space-x-2'>
                {tags?.map((tag, index) => (
                <Tag key={index} backgroundColor='blackLight' textColor='white' name={tag} />
                ))}
            </div>
          </div>
          
        </div>
        <div className='flex w-full items-center'>
            <div className='flex w-full mt-4'>
              {/* {userMembers.slice(0, 4).join(', ')}
              {userMembers.length > 4 && <span> and {userMembers.length - 4} more</span>} */}
              <ProjectMembers memberUsernames={userMembers} />
            </div>
            <div className='ml-auto'>
              <p>{payment}</p>
            </div>
        </div>
        
      </div>
    </div>
  );
}
