export default function Post({
  datePosted,
  authorID,
  authorName,
  authorUsername,
  title,
  communityName,
  communityIcon,
  numUpvotes,
  numDownvotes,
  comments,
  numViews,
  images,
  flairs,
  content,
}) {
  return (
    <div className="flex flex-col w-full bg-white border-b border-gray-200">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center">
          <img src={communityIcon} alt="Community Icon" className="w-8 h-8 rounded-full" />
          <span className="text-sm font-semibold text-gray-600 ml-2">{communityName}</span>
        </div>
        <span className="text-sm text-gray-400">{datePosted}</span>
      </div>
      <div className="p-4">
        <h1 className="text-lg font-semibold">{title}</h1>
        <p className="text-sm text-gray-600 mt-2">{content}</p>
        {images.length > 0 && (
          <div className="flex flex-wrap mt-4">
            {images.map((image, index) => (
              <img key={index} src={image} alt="Post Image" className="w-32 h-32 object-cover rounded-lg mr-2 mb-2" />
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between p-4 border-t border-gray-200">
        <div className="flex items-center">
          <span className="text-sm font-semibold text-gray-600 ml-2">Posted by {authorUsername}</span>
        </div>
        <div className="flex items-center">
          <span className="text-sm text-gray-400 mr-2">{numUpvotes} Upvotes</span>
          <span className="text-sm text-gray-400 mr-2">{numDownvotes} Downvotes</span>
          <span className="text-sm text-gray-400 mr-2">{numViews} Views</span>
          <span className="text-sm text-gray-400">{comments.length} Comments</span>
        </div>
      </div>
    </div>
  );
}
