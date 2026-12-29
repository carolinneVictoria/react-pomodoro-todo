import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "../Settings/settings.module.css";

// preencha com os nomes; a linha só aparece quando houver algum
const AUTHORS: string[] = [];

export const Credits = () => (
    <div className={styles.form}>
        <h2><PomyoIcon name="star" /> Créditos</h2>
        {AUTHORS.length > 0 && <p className={styles.hint}>Feito por {AUTHORS.join(", ")}.</p>}
        <p className={styles.hint}>3D, animação e design: Douglas Erbert</p>
    </div>
);
