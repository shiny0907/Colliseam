import Image from 'next/image';
import Tag from '@/app/ui/components/Tag'

export default function ProjectCard({ name, owner, description, numMembers, nameMembers, tags, image, payment }) {

    // algorithm to find the most popular tag (placeholder for now)
    const mostPopularTag = tags?.length > 0 ? tags[0] : 'No tags';

    return (
        <div className="flex space-y-1 text-white rounded-3xl w-1/5">
            <div className=''>
                {image && <Image src={image} alt={name} width={200} height={200} />}
            </div>

            <div className='p-2 flex flex-col w-full '>
                <div className='flex flex-col'>
                    <h1 className='text-xl font-bold text-white'>{name}</h1>
                    <p className='text-sm text-gray2'>Owner: {owner}</p>
                </div>
                <div className='flex flex-col'>
                    <p className='text-gray2 text-sm'>Description: {description}</p>
                    <p>Number of Members: {numMembers}</p>
                    <p>Tags: {tags?.join(', ')}</p>
                    {/* Tags Component */}
                    <div className='flex flex-wrap'>
                        {tags?.map((tag, index) => (
                            <Tag key={index} backgroundColor='blackLight' textColor='white' name={tag} />
                        ))}
                    </div>
                </div>

                <p>Members: {nameMembers?.join(', ')}</p>
                <p>Most Popular Tag: {mostPopularTag}</p>
                <p>{payment}</p>
            </div>
        </div>
    );
}
