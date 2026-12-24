import { useEffect } from "react";
import styles from "./undotoast.module.css";
import { useTodo } from "../../hooks/useTodo";

const DURATION_MS = 6000;

export const UndoToast = () => {
    const { lastDeletedId, undoDelete, dismissUndo } = useTodo();

    useEffect(() => {
        if (!lastDeletedId) return;
        const id = setTimeout(dismissUndo, DURATION_MS);
        return () => clearTimeout(id);
    }, [lastDeletedId, dismissUndo]);

    // a região fica sempre no DOM para o leitor de tela anunciar o conteúdo
    return (
        <div className={styles.region} role="status">
            {lastDeletedId && (
                <div className={styles.toast}>
                    <span>Tarefa excluída</span>
                    <button type="button" onClick={undoDelete}>Desfazer</button>
                </div>
            )}
        </div>
    );
};
