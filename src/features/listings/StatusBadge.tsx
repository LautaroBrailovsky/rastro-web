import { STATUS_LABELS } from "../../app/labels";
import styles from "./StatusBadge.module.css";

type StatusBadgeProps = {
  status: string; // AVAILABLE, RESERVED, SOLD... (también los de las ofertas)
};

export function StatusBadge({ status }: StatusBadgeProps) {
  // styles[status] es la clase que se llama igual que el estado: styles.AVAILABLE, styles.SOLD...
  return <span className={`${styles.badge} ${styles[status]}`}>{STATUS_LABELS[status]}</span>;
}
