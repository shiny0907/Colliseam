import Image from 'next/image';
import Tag from '@/app/ui/components/Tag';
import ProjectMembers from '@/app/(main)/projects/components/ProjectMembersAvatars';

export default function ProjectCard({ name, owner, description, numMembers, userMembers, tags, image, budget}) {
  let memberUsernames = []
  if(numMembers.length >= 3)
    memberUsernames.slice(0, 3)
  return (
    <div className="flex flex-col space-y-1 text-white rounded-3xl w-72 border-blackLight border-2 shrink-0">
      <div className='w-full max-w-full'>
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

      <div className='p-2 flex flex-col max-w-full flex-grow'>
        <div className='flex flex-col'>
          <h1 className='text-xl font-bold text-white'>{name}</h1>
          <p className='text-base text-gray2 font-medium'>{owner}</p>
        </div>
        <div className='flex flex-col space-y-1 text-sm flex-grow'>
          <p className='text-gray2'>{description}</p>
          <div className='flex flex-wrap space-x-2 gap-2'>
              {tags?.map((tag, index) => (
              <Tag key={index} backgroundColor='blackLight' textColor='white' name={tag} />
              ))}
          </div>
        </div>
        <div className='flex w-full items-center mt-auto pt-2'>
            <div className='flex'>
              <ProjectMembers memberUsernames={userMembers} />
            </div>
            <div className='ml-auto'>
              <p>${budget}</p>
            </div>
        </div>
      </div>
    </div>
  );
}
