export default function ImageGrid({ images }: { images: string[] }) {
  return (
    <>
      {images.length === 1 && <img src={images[0]} alt="Post Image" className="w-full h-96 object-cover mt-4 rounded-2xl" />}
      {images.length === 2 && (
        <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl h-96 overflow-hidden">
          {images.map((image, index) => (
            <img key={index} src={image} alt="Post Image" className="w-full h-full object-cover" />
          ))}
        </div>
      )}
      {images.length === 3 && (
        <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl overflow-hidden">
          <img src={images[0]} alt="Post Image" className="w-full h-96 object-cover" />
          <div className="grid grid-rows-2 gap-[0.1rem] h-96">
            <img src={images[1]} alt="Post Image" className="w-full h-full object-cover" />
            <img src={images[2]} alt="Post Image" className="w-full h-full object-cover" />
          </div>
        </div>
      )}
      {images.length >= 4 && (
        <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl overflow-hidden">
          {images.slice(0, 4).map((image, index) => (
            <img key={index} src={image} alt="Post Image" className="w-full h-48 object-cover" />
          ))}
        </div>
      )}
    </>
  );
}
