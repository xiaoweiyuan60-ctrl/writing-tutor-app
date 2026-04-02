interface Props {
  imageUrl: string;
  onClose: () => void;
}

export default function ContactDialog({ imageUrl, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景 */}
      <div className="absolute inset-0 bg-black bg-opacity-70" onClick={onClose} />

      {/* 图片容器 */}
      <div className="relative max-w-2xl max-h-[90vh] p-4">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute -top-2 -left-2 w-12 h-12 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-2xl shadow-lg transition-colors z-10"
        >
          ❌
        </button>

        {/* 1:1 图片 */}
        <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-2xl">
          <img
            src={imageUrl}
            alt="联系老师"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}
