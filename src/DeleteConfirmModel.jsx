function DeleteConfirmModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className="bg-[#13131f] border border-white/10 rounded-2xl px-8 py-7 flex flex-col items-center gap-5 shadow-2xl w-[90%] max-w-sm"
        style={{ fontFamily: "'Syne', sans-serif" }}
      >
        {/* Icon */}
        <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="#f87171" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 11v4M14 11v4" stroke="#f87171" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </div>

        {/* Text */}
        <div className="text-center">
          <h3 className="text-white font-bold text-lg mb-1">Delete this chat?</h3>
          <p className="text-white/40 text-sm leading-relaxed">
            This will permanently delete the conversation. This action cannot be undone.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 w-full">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 text-sm font-semibold hover:bg-white/5 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition cursor-pointer"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;