import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import TimeSlot from './TimeSlot';
import { addLocalSlot, updateLocalSlot, removeLocalSlot } from '../../redux/slices/routineSlice';
import { checkConflicts } from '../../utils/conflictChecker';
import toast from 'react-hot-toast';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

const RoutineGrid = ({ timeSlots, onSlotClick, onSlotDelete }) => {
  const dispatch = useDispatch();
  const { slots } = useSelector((state) => state.routine);
  const { rooms } = useSelector((state) => state.rooms);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    // Parse destination to get day and time
    const [day, startTime] = destination.droppableId.split('_');

    // Check if it's a new item from the panel or moving existing slot
    if (source.droppableId === 'sections-panel') {
      // Adding new slot
      const newSlot = {
        _id: `temp_${Date.now()}`,
        day,
        startTime,
        endTime: calculateEndTime(startTime, 50),
        ...JSON.parse(draggableId),
      };

      const conflicts = checkConflicts(newSlot, slots, rooms);
      if (conflicts.length > 0) {
        toast.error(conflicts[0].message);
      } else {
        dispatch(addLocalSlot(newSlot));
      }
    } else {
      // Moving existing slot
      const slotToMove = slots.find((s) => s._id === draggableId);
      if (slotToMove) {
        const updatedSlot = {
          ...slotToMove,
          day,
          startTime,
          endTime: calculateEndTime(startTime, 50),
        };
        
        // Check conflicts for moved slot
        const conflicts = checkConflicts(updatedSlot, slots.filter(s => s._id !== draggableId), rooms);
        if (conflicts.length > 0) {
          toast.error(conflicts[0].message);
        } else {
          dispatch(updateLocalSlot(updatedSlot));
        }
      }
    }
  };

  const calculateEndTime = (startTime, duration) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + duration;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };

  // Get ALL slots for a given day and time (multiple sections can be in same slot)
  const getSlotsForCell = (day, timeSlot) => {
    return slots.filter(
      (slot) => slot.day === day && slot.startTime === timeSlot.start
    );
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="routine-grid-wrapper">
        <div className="routine-grid">
          {/* Header Row */}
          <div className="routine-header-cell time-header">Time</div>
          {DAYS.map((day) => (
            <div key={day} className="routine-header-cell day-header">
              {day}
            </div>
          ))}

          {/* Time Slots */}
          {timeSlots.map((timeSlot, rowIndex) => (
            <React.Fragment key={timeSlot.start}>
              {/* Time Column */}
              <div className={`routine-time-cell ${timeSlot.isBreak ? 'break' : ''}`}>
                <span className="time-start">{timeSlot.start}</span>
                <span className="time-end">{timeSlot.end}</span>
                {timeSlot.isBreak && <span style={{ fontSize: '10px' }}>Break</span>}
              </div>

              {/* Day Columns */}
              {DAYS.map((day) => {
                const cellSlots = getSlotsForCell(day, timeSlot);
                const droppableId = `${day}_${timeSlot.start}`;
                const isBreak = timeSlot.isBreak;

                return (
                  <Droppable key={droppableId} droppableId={droppableId}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`routine-slot ${isBreak ? 'break-slot' : ''} ${
                          snapshot.isDraggingOver ? 'drag-over' : ''
                        } ${cellSlots.length === 0 && !isBreak ? 'droppable' : ''}`}
                        onClick={() => !isBreak && onSlotClick(day, timeSlot)}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          padding: '4px',
                          minHeight: '80px',
                        }}
                      >
                        {cellSlots.length > 0 ? (
                          cellSlots.map((slotData) => (
                            <TimeSlot
                              key={slotData._id}
                              slot={slotData}
                              onDelete={(e) => {
                                e?.stopPropagation?.();
                                onSlotDelete(slotData._id);
                              }}
                            />
                          ))
                        ) : !isBreak ? (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            color: 'var(--text-muted)',
                            fontSize: 'var(--font-size-xs)',
                          }}>
                            + Add
                          </div>
                        ) : null}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </DragDropContext>
  );
};

export default RoutineGrid;
