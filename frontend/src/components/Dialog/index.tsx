import { useEffect, useRef, type ReactNode } from "react";
import styles from "./dialog.module.css";
import { IconClose } from "../Icons";

type DialogProps = {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    className?: string;
};

const Dialog = ({ isOpen, onClose, children, className = "" }: DialogProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        }

        if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        const handleClose = () => {
            onClose();
        };

        dialog.addEventListener("close", handleClose);

        return () => {
            dialog.removeEventListener("close", handleClose);
        };
    }, [onClose]);

    return (
        <dialog ref={dialogRef} className={`${styles.dialog} ${className}`}>
            <div className={styles.closeWrapper}>
                <button
                    type="button"
                    autoFocus
                    onClick={onClose}
                    className={styles.btnClose}
                    aria-label="Fechar"
                >
                    <IconClose />
                </button>
            </div>

            <div className="body">
                {children}
            </div>
        </dialog>
    );
};

export default Dialog;