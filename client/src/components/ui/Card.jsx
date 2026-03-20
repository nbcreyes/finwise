import styles from './Card.module.css';

const Card = ({ children, className = '', onClick, hoverable = false, padding = 'md' }) => {
  return (
    <div
      className={[styles.card, styles[padding], hoverable ? styles.hoverable : '', onClick ? styles.clickable : '', className].join(' ')}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;