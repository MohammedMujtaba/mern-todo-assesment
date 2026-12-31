import { TransitionGroup } from 'react-transition-group';
import { Button, Collapse, Skeleton, Typography } from '@mui/material';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import TaskItem from './TaskItem';
import { colors } from '../theme';

const TaskList = ({
  tasks,
  isLoading,
  isFiltered,
  isDraggable,
  hasCompleted,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
  onClearCompleted,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    const oldIndex = tasks.findIndex((task) => task._id === active.id);
    const newIndex = tasks.findIndex((task) => task._id === over.id);
    onReorder(arrayMove(tasks, oldIndex, newIndex));
  };

  const renderContent = () => {
    if (isLoading) {
      return [1, 2, 3].map((key) => <Skeleton key={key} height={52} />);
    }

    if (tasks.length === 0) {
      return (
        <Typography color="text.secondary" className="py-10 text-center">
          {isFiltered ? 'No matching tasks' : 'No tasks here yet'}
        </Typography>
      );
    }

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={tasks.map((task) => task._id)} strategy={verticalListSortingStrategy}>
          <TransitionGroup role="list" aria-label="Tasks">
            {tasks.map((task) => (
              <Collapse key={task._id}>
                <TaskItem
                  task={task}
                  isDraggable={isDraggable}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </Collapse>
            ))}
          </TransitionGroup>
        </SortableContext>
      </DndContext>
    );
  };

  return (
    <div
      className="flex flex-col rounded-3xl px-3 pb-4 pt-3 sm:px-6"
      style={{ background: colors.beige, minHeight: 320 }}
    >
      <div className="flex-1">{renderContent()}</div>

      <div className="mt-6 flex justify-end">
        <Button
          size="small"
          onClick={onClearCompleted}
          disabled={!hasCompleted}
          startIcon={<DeleteSweepOutlinedIcon />}
        >
          Clear Completed
        </Button>
      </div>
    </div>
  );
};

export default TaskList;
