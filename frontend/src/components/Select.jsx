import { Select as Primitive } from 'radix-ui';
import { useId } from 'react';
import { Icon } from './Icon.jsx';
import styles from './Select.module.css';

/** Власний список замість системного. Radix відповідає за клавіатуру й читачі екрана. */
export function Select({ label, options, value, onChange, className = '' }) {
  const id = useId();

  return (
    <div className={className}>
      <span className={styles.label} id={id}>
        {label}
      </span>
      <Primitive.Root value={value} onValueChange={onChange}>
        <Primitive.Trigger className={styles.trigger} aria-labelledby={id}>
          <Primitive.Value />
          <Primitive.Icon className={styles.arrow}>
            <Icon name="chevron-down" size={18} />
          </Primitive.Icon>
        </Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content className={styles.content} position="popper" sideOffset={6}>
            <Primitive.Viewport className={styles.viewport}>
              {options.map((option) => (
                <Primitive.Item key={option.value} className={styles.item} value={option.value}>
                  <Primitive.ItemText>{option.label}</Primitive.ItemText>
                  <Primitive.ItemIndicator>
                    <Icon name="check" size={18} />
                  </Primitive.ItemIndicator>
                </Primitive.Item>
              ))}
            </Primitive.Viewport>
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </div>
  );
}
