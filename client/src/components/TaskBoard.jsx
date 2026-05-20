import React, { useState } from 'react';
import TaskCard from './TaskCard';

const COLUMNS = [
  { id: 'Pending', name: 'Pending', color: 'bg-indigo-500' },
  { id: 'In Progress', name: 'In Progress', color: 'bg-amber-500' },
  { id: 'Completed', name: 'Completed', color: 'bg-emerald-500' },
];

const TaskBoard = ({ tasks, onEdit, onDelete, onStatusChange }) => {
  const [dragOverCol, setDragOverCol] = useState(null);

  // Drag over handler to allow dropping
  const handleDragOver = (e, colId) => {
    e.preventDefault();
    setDragOverCol(colId);
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onStatusChange(taskId, colId);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start mt-6 select-none">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        const isOver = dragOverCol === col.id;

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col bg-gray-100/50 dark:bg-slate-900/40 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 transition-all duration-200 ${
              isOver ? 'drag-over shadow-lg scale-[1.01]' : ''
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-250 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${col.color}`} />
                <h3 className="font-bold text-gray-800 dark:text-slate-200 text-sm">
                  {col.name}
                </h3>
              </div>
              <span className="text-xs font-bold text-gray-500 bg-gray-200 dark:bg-slate-850 px-2 py-0.5 rounded-full">
                {colTasks.length}
              </span>
            </div>

            {/* Task list inside Column */}
            <div className="flex flex-col gap-4 overflow-y-auto max-h-[70vh] min-h-[250px] pb-6 pr-1">
              {colTasks.length > 0 ? (
                colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-gray-200 dark:border-slate-800/50 rounded-xl h-full">
                  <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">
                    No tasks {col.id.toLowerCase()}
                  </p>
                  <p className="text-[10px] text-gray-450 dark:text-slate-600 mt-1">
                    Drag tasks here to update status
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskBoard;
