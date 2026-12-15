import Modal from "@/components/ui/Modal";

export default function PauseDialog({ onResume, onRestart, onQuit }) {
    return (
        <Modal title="Pause" onClose={onResume} closeLabel="Reprendre la partie">
            <div className="grid gap-4">
                <button type="button" data-autofocus className="btn bg-gold text-2xl" onClick={onResume}>
                    Reprendre
                </button>
                <button type="button" className="btn" onClick={onRestart}>
                    Recommencer
                </button>
                <button type="button" className="btn" onClick={onQuit}>
                    Quitter la partie
                </button>
            </div>
        </Modal>
    );
}
