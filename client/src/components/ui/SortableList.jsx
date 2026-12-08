import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { move } from '@/lib/immutable';
import { Button } from './Button';

function SortableItem({ id, label, isFirst, isLast, onMoveUp, onMoveDown, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

  const controls = (
    <div className="flex shrink-0 items-center">
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${label}`}
        className="grid size-8 cursor-grab touch-none place-items-center rounded-md text-muted hover:bg-ground"
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <Button variant="ghost" size="icon" icon={ChevronUp} className="size-8" aria-label={`Move ${label} up`} disabled={isFirst} onClick={onMoveUp} />
      <Button variant="ghost" size="icon" icon={ChevronDown} className="size-8" aria-label={`Move ${label} down`} disabled={isLast} onClick={onMoveDown} />
    </div>
  );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? 'relative z-10 opacity-80 shadow-lg' : ''}
    >
      {children(controls)}
    </li>
  );
}

/**
 * A list that reorders by dragging, by keyboard or with up/down buttons.
 * renderItem(item, index, controls) decides where the controls go.
 */
export function SortableList({ items, onChange, getLabel, renderItem }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const indexOf = (id) => items.findIndex((item) => item.id === id);
    onChange(move(items, indexOf(active.id), indexOf(over.id)));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2">
          {items.map((item, index) => (
            <SortableItem
              key={item.id}
              id={item.id}
              label={getLabel(item)}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              onMoveUp={() => onChange(move(items, index, index - 1))}
              onMoveDown={() => onChange(move(items, index, index + 1))}
            >
              {(controls) => renderItem(item, index, controls)}
            </SortableItem>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
