type Props = {
  title: string;
  onBack?: () => void;
  onClose: () => void;
};

function WindowTitleBar({ title, onBack, onClose }: Props) {
  return (
    <>
      <div className="w-16">
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex min-h-11 items-center px-1 text-slate-300 text-sm sm:min-h-7 sm:text-xs cursor-pointer hover:text-slate-200"
          >
            ◀ 뒤로
          </button>
        )}
      </div>
      <span className="text-slate-500 text-xs">{title}</span>
      <div className="w-16 flex justify-end">
        <button
          onClick={onClose}
          className="inline-flex min-h-11 items-center px-1 text-slate-300 text-sm sm:min-h-7 sm:text-xs cursor-pointer hover:text-slate-200"
        >
          ✕ 닫기
        </button>
      </div>
    </>
  );
}

export default WindowTitleBar;
