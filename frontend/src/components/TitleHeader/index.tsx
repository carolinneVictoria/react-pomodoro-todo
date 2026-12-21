import styles from './titleheader.module.css'

export const TitleHeader = () => {
    return (
        <div className={styles.header}>
            <h1 className={styles.titulo}>🍅 Tomatinho</h1>
            <p>Vamos focar juntinhos</p>
        </div>
    )
}