// src/components/Message.jsx
export default function Message({ text, image, isOwn, time }) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
        <div
          className={`rounded-2xl px-4 py-2.5 shadow-sm ${
            isOwn
              ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-br-sm'
              : 'bg-white text-gray-900 border border-gray-200 rounded-bl-sm'
          }`}
        >
          {image && (
            <img
              src={image}
              alt="Message attachment"
              className="max-w-full h-auto rounded-lg mb-2"
            />
          )}
          {text && (
            <p className={`text-sm leading-relaxed ${isOwn ? 'text-white' : 'text-gray-900'}`}>
              {text}
            </p>
          )}
          <p className={`text-xs mt-1.5 ${isOwn ? 'text-right text-blue-100' : 'text-left text-gray-500'}`}>
            {time}
          </p>
        </div>
      </div>
    </div>
  );
}