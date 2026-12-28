import sprite from '../assets/sprite.svg?no-inline';

export function Icon({ name, size = 20, className }) {
  return (
    <svg className={className} width={size} height={size} aria-hidden="true" focusable="false">
      <use href={`${sprite}#${name}`} />
    </svg>
  );
}
