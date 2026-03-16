import jsPDF from 'jspdf';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

/**
 * Generate time slots from schedule settings
 */
const generateTimeSlots = (schedule) => {
  const slots = [];
  const {
    startTime = '08:00',
    endTime = '17:30',
    classDuration = 50,
    shortBreak = 10,
    longBreakStart = '10:50',
    longBreakEnd = '11:30',
  } = schedule || {};

  let current = parseTime(startTime);
  const end = parseTime(endTime);
  const longStart = parseTime(longBreakStart);
  const longEnd = parseTime(longBreakEnd);

  while (current < end) {
    if (current >= longStart && current < longEnd) {
      slots.push({
        start: formatTime(longStart),
        end: formatTime(longEnd),
        isBreak: true,
        breakType: 'long',
      });
      current = longEnd;
      continue;
    }

    const slotEnd = current + classDuration;
    if (current < longStart && slotEnd > longStart) {
      current = longStart;
      continue;
    }

    if (slotEnd <= end) {
      slots.push({
        start: formatTime(current),
        end: formatTime(slotEnd),
        isBreak: false,
      });
      current = slotEnd + shortBreak;
    } else {
      break;
    }
  }

  return slots;
};

const parseTime = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

/**
 * Export Department Routine PDF (shows ALL sections with complete info)
 */
export const exportDepartmentPDF = (routineName, schedule, slots) => {
  const pdf = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;

  // Title
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(44, 62, 80);
  pdf.text('Department Master Routine', pageWidth / 2, margin + 4, { align: 'center' });

  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(127, 140, 141);
  pdf.text(`All Sections - Complete Weekly Schedule`, pageWidth / 2, margin + 8, { align: 'center' });
  pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, margin + 11, { align: 'center' });

  // Get unique sections with pastel colors
  const sectionNames = [...new Set(slots.map(s => s.sectionName))].sort();
  const sectionColors = {};
  const pastelColors = ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];
  sectionNames.forEach((name, idx) => {
    sectionColors[name] = pastelColors[idx % pastelColors.length];
  });

  // Legend
  let legendX = margin;
  let legendY = margin + 15;
  pdf.setFontSize(5);
  sectionNames.forEach((section, idx) => {
    const color = sectionColors[section];
    const rgb = hexToRgb(color);
    pdf.setFillColor(rgb[0], rgb[1], rgb[2]);
    pdf.circle(legendX + 2, legendY + 1.5, 1.5, 'F');
    pdf.setTextColor(44, 62, 80);
    pdf.text(section, legendX + 4.5, legendY + 2);
    legendX += 22;
    if ((idx + 1) % 10 === 0) {
      legendX = margin;
      legendY += 4;
    }
  });

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const timeSlots = generateTimeSlots(schedule);
  
  const tableTop = legendY + 5;
  const timeColWidth = 13;
  const dayColWidth = (pageWidth - 2 * margin - timeColWidth) / 5;
  const baseRowHeight = 10; // Base height for 1 slot
  const slotHeight = 8; // Height per additional slot
  const headerHeight = 6;
  
  // Column widths within each day - increased for teacher names
  const courseColWidth = dayColWidth * 0.22;  // 22% for course
  const sectionColWidth = dayColWidth * 0.23; // 23% for section
  const roomColWidth = dayColWidth * 0.22;    // 22% for room
  const teacherColWidth = dayColWidth * 0.33; // 33% for teacher (largest)

  // Draw EACH DAY on separate page for maximum clarity
  DAYS.forEach((day, dayIndex) => {
    // New page for each day
    if (dayIndex > 0) {
      pdf.addPage('landscape');
    }
    if (dayIndex === 0) {
      pdf.addPage('landscape');
    }
    
    let currentY = margin;

    // Day title - VERY PROMINENT
    pdf.setFillColor(52, 73, 94);
    pdf.rect(margin, currentY, 50, 6, 'F');
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.text(day, margin + 2, currentY + 4, { align: 'left' });
    currentY += 8;

    // Table header - DARKER background for visibility
    let colX = margin + timeColWidth;
    
    // Time header
    pdf.setFillColor(52, 73, 94);
    pdf.setDrawColor(52, 73, 94);
    pdf.rect(margin, currentY, timeColWidth, headerHeight, 'F');
    pdf.rect(margin, currentY, timeColWidth, headerHeight, 'S');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(6);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Time', margin + timeColWidth / 2, currentY + 4, { align: 'center' });
    
    // Course Code column header
    pdf.setFillColor(52, 73, 94);
    pdf.rect(colX, currentY, courseColWidth, headerHeight, 'F');
    pdf.rect(colX, currentY, courseColWidth, headerHeight, 'S');
    pdf.setTextColor(255, 255, 255);
    pdf.text('Course Code', colX + courseColWidth / 2, currentY + 4, { align: 'center' });
    colX += courseColWidth;
    
    // Section column header
    pdf.setFillColor(52, 73, 94);
    pdf.rect(colX, currentY, sectionColWidth, headerHeight, 'F');
    pdf.rect(colX, currentY, sectionColWidth, headerHeight, 'S');
    pdf.setTextColor(255, 255, 255);
    pdf.text('Section', colX + sectionColWidth / 2, currentY + 4, { align: 'center' });
    colX += sectionColWidth;
    
    // Room No. column header
    pdf.setFillColor(52, 73, 94);
    pdf.rect(colX, currentY, roomColWidth, headerHeight, 'F');
    pdf.rect(colX, currentY, roomColWidth, headerHeight, 'S');
    pdf.setTextColor(255, 255, 255);
    pdf.text('Room No.', colX + roomColWidth / 2, currentY + 4, { align: 'center' });
    colX += roomColWidth;
    
    // Teacher column header
    pdf.setFillColor(52, 73, 94);
    pdf.rect(colX, currentY, teacherColWidth, headerHeight, 'F');
    pdf.rect(colX, currentY, teacherColWidth, headerHeight, 'S');
    pdf.setTextColor(255, 255, 255);
    pdf.text('Teacher', colX + teacherColWidth / 2, currentY + 4, { align: 'center' });

    currentY += headerHeight;

    // Draw time slots for this day
    timeSlots.forEach((timeSlot, rowIndex) => {
      // Find ALL slots for this day and time
      const daySlots = slots.filter(s => s.day === day && s.startTime === timeSlot.start);
      
      // DYNAMIC row height based on number of slots
      const dynamicRowHeight = baseRowHeight + (Math.max(0, daySlots.length - 1) * slotHeight);
      
      if (currentY + dynamicRowHeight > pageHeight - margin - 5) {
        pdf.addPage('landscape');
        currentY = margin;
        // Redraw header - DARK background
        let colX = margin + timeColWidth;
        
        // Time header
        pdf.setFillColor(52, 73, 94);
        pdf.rect(margin, currentY, timeColWidth, headerHeight, 'F');
        pdf.rect(margin, currentY, timeColWidth, headerHeight, 'S');
        pdf.setTextColor(255, 255, 255);
        pdf.text('Time', margin + timeColWidth / 2, currentY + 4, { align: 'center' });
        
        // Course Code
        pdf.setFillColor(52, 73, 94);
        pdf.rect(colX, currentY, courseColWidth, headerHeight, 'F');
        pdf.rect(colX, currentY, courseColWidth, headerHeight, 'S');
        pdf.setTextColor(255, 255, 255);
        pdf.text('Course Code', colX + courseColWidth / 2, currentY + 4, { align: 'center' });
        colX += courseColWidth;
        
        // Section
        pdf.setFillColor(52, 73, 94);
        pdf.rect(colX, currentY, sectionColWidth, headerHeight, 'F');
        pdf.rect(colX, currentY, sectionColWidth, headerHeight, 'S');
        pdf.setTextColor(255, 255, 255);
        pdf.text('Section', colX + sectionColWidth / 2, currentY + 4, { align: 'center' });
        colX += sectionColWidth;
        
        // Room No.
        pdf.setFillColor(52, 73, 94);
        pdf.rect(colX, currentY, roomColWidth, headerHeight, 'F');
        pdf.rect(colX, currentY, roomColWidth, headerHeight, 'S');
        pdf.setTextColor(255, 255, 255);
        pdf.text('Room No.', colX + roomColWidth / 2, currentY + 4, { align: 'center' });
        colX += roomColWidth;
        
        // Teacher
        pdf.setFillColor(52, 73, 94);
        pdf.rect(colX, currentY, teacherColWidth, headerHeight, 'F');
        pdf.rect(colX, currentY, teacherColWidth, headerHeight, 'S');
        pdf.setTextColor(255, 255, 255);
        pdf.text('Teacher', colX + teacherColWidth / 2, currentY + 4, { align: 'center' });
        currentY += headerHeight;
      }

      const isBreak = timeSlot.isBreak;
      
      // Alternating row colors
      if (isBreak) {
        pdf.setFillColor(255, 249, 230);
      } else if (rowIndex % 2 === 0) {
        pdf.setFillColor(255, 255, 255);
      } else {
        pdf.setFillColor(248, 249, 250);
      }

      pdf.setDrawColor(209, 213, 219);

      // Time column
      pdf.rect(margin, currentY, timeColWidth, dynamicRowHeight, 'F');
      pdf.rect(margin, currentY, timeColWidth, dynamicRowHeight, 'S');
      pdf.setTextColor(44, 62, 80);
      pdf.setFontSize(6);
      pdf.setFont('helvetica', 'bold');
      pdf.text(timeSlot.start, margin + 0.5, currentY + 4);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(127, 140, 141);
      pdf.text(timeSlot.end, margin + 0.5, currentY + 8.5);

      colX = margin + timeColWidth;
      
      if (daySlots.length > 0) {
        // Course column - stack all courses
        pdf.setFillColor(255, 255, 255);
        pdf.rect(colX, currentY, courseColWidth, dynamicRowHeight, 'F');
        pdf.rect(colX, currentY, courseColWidth, dynamicRowHeight, 'S');
        
        daySlots.forEach((slotData, slotIdx) => {
          const color = sectionColors[slotData.sectionName] || '#3498db';
          const rgb = hexToRgb(color);
          const slotY = currentY + (slotIdx * slotHeight);
          
          // Colored left border for each
          pdf.setDrawColor(rgb[0], rgb[1], rgb[2]);
          pdf.setLineWidth(0.5);
          pdf.line(colX, slotY, colX, slotY + slotHeight);
          
          // Horizontal separator line between slots
          if (slotIdx < daySlots.length) {
            pdf.setDrawColor(209, 213, 219);
            pdf.setLineWidth(0.3);
            pdf.line(colX, slotY + slotHeight, colX + courseColWidth, slotY + slotHeight);
          }
          
          pdf.setFontSize(5);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(44, 62, 80);
          pdf.text(slotData.course?.code || '', colX + 1, slotY + 5);
        });
        colX += courseColWidth;
        
        // Section column - stack all sections
        pdf.setFillColor(255, 255, 255);
        pdf.rect(colX, currentY, sectionColWidth, dynamicRowHeight, 'F');
        pdf.rect(colX, currentY, sectionColWidth, dynamicRowHeight, 'S');
        
        daySlots.forEach((slotData, slotIdx) => {
          const slotY = currentY + (slotIdx * slotHeight);
          
          // Horizontal separator line between slots
          if (slotIdx < daySlots.length) {
            pdf.setDrawColor(209, 213, 219);
            pdf.setLineWidth(0.3);
            pdf.line(colX, slotY + slotHeight, colX + sectionColWidth, slotY + slotHeight);
          }
          
          pdf.setFontSize(5);
          pdf.setTextColor(44, 62, 80);
          pdf.text(slotData.sectionName, colX + 1, slotY + 5);
        });
        colX += sectionColWidth;
        
        // Room column - stack all rooms
        pdf.setFillColor(255, 255, 255);
        pdf.rect(colX, currentY, roomColWidth, dynamicRowHeight, 'F');
        pdf.rect(colX, currentY, roomColWidth, dynamicRowHeight, 'S');
        
        daySlots.forEach((slotData, slotIdx) => {
          const slotY = currentY + (slotIdx * slotHeight);
          
          // Horizontal separator line between slots
          if (slotIdx < daySlots.length) {
            pdf.setDrawColor(209, 213, 219);
            pdf.setLineWidth(0.3);
            pdf.line(colX, slotY + slotHeight, colX + roomColWidth, slotY + slotHeight);
          }
          
          pdf.setFontSize(6);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(52, 152, 219);
          pdf.text(slotData.roomNumber || '', colX + 1, slotY + 5.5);
        });
        colX += roomColWidth;
        
        // Teacher column - stack all teachers (wider column)
        pdf.setFillColor(255, 255, 255);
        pdf.rect(colX, currentY, teacherColWidth, dynamicRowHeight, 'F');
        pdf.rect(colX, currentY, teacherColWidth, dynamicRowHeight, 'S');
        
        daySlots.forEach((slotData, slotIdx) => {
          const slotY = currentY + (slotIdx * slotHeight);
          const teacherName = slotData.teacher || 'TBA';
          
          // Horizontal separator line between slots
          if (slotIdx < daySlots.length) {
            pdf.setDrawColor(209, 213, 219);
            pdf.setLineWidth(0.3);
            pdf.line(colX, slotY + slotHeight, colX + teacherColWidth, slotY + slotHeight);
          }
          
          pdf.setFontSize(5);
          pdf.setTextColor(52, 73, 94);
          pdf.text(teacherName.substring(0, 18), colX + 1, slotY + 5);
        });
      } else {
        // Empty slot - no class at this time
        pdf.setFillColor(255, 255, 255);
        pdf.rect(colX, currentY, courseColWidth + sectionColWidth + roomColWidth + teacherColWidth, dynamicRowHeight, 'F');
        pdf.rect(colX, currentY, courseColWidth + sectionColWidth + roomColWidth + teacherColWidth, dynamicRowHeight, 'S');
      }

      currentY += dynamicRowHeight;
    });
  });

  // Footer
  pdf.setTextColor(189, 195, 199);
  pdf.setFontSize(5);
  pdf.text('TeachSphere - Department Master Routine', pageWidth / 2, pageHeight - 4, { align: 'center' });

  // Save
  pdf.save(`${routineName.replace(/\s+/g, '_')}_Master_Routine.pdf`);
};

/**
 * Export Section-specific PDF - Light theme with CLEAR day headers
 */
export const exportSectionPDF = (routineName, schedule, slots, sectionName) => {
  const pdf = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;

  // Filter slots for this section
  const sectionSlots = slots.filter(s => s.sectionName === sectionName);
  const sectionColor = '#3498db'; // Light blue
  const sectionRgb = hexToRgb(sectionColor);

  // Title - Light and clean
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(44, 62, 80);
  pdf.text(`${sectionName} - Class Schedule`, pageWidth / 2, margin + 5, { align: 'center' });

  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(127, 140, 141);
  pdf.text(`${routineName}`, pageWidth / 2, margin + 9, { align: 'center' });
  pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, margin + 12, { align: 'center' });

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const timeSlots = generateTimeSlots(schedule);
  
  // Table setup - larger for better visibility, NO OVERLAPPING
  const tableTop = margin + 18;
  const timeColWidth = 20;
  const dayColWidth = (pageWidth - 2 * margin - timeColWidth) / 5;
  const rowHeight = 16; // Increased from 14 to 16
  const headerHeight = 8;

  // Draw header row with DAYS - VERY CLEAR with dark background
  // Time header
  pdf.setFillColor(52, 73, 94);
  pdf.setDrawColor(52, 73, 94);
  pdf.rect(margin, tableTop, timeColWidth, headerHeight, 'F');
  pdf.rect(margin, tableTop, timeColWidth, headerHeight, 'S');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Time', margin + timeColWidth / 2, tableTop + 5, { align: 'center' });

  // Day headers - SUNDAY, MONDAY, etc.
  DAYS.forEach((day, index) => {
    const x = margin + timeColWidth + index * dayColWidth;
    pdf.setFillColor(52, 73, 94);
    pdf.rect(x, tableTop, dayColWidth, headerHeight, 'F');
    pdf.rect(x, tableTop, dayColWidth, headerHeight, 'S');
    pdf.setTextColor(255, 255, 255);
    pdf.text(day.toUpperCase(), x + dayColWidth / 2, tableTop + 5, { align: 'center' });
  });

  // Generate time slots
  let currentY = tableTop + headerHeight;

  timeSlots.forEach((timeSlot, rowIndex) => {
    if (currentY + rowHeight > pageHeight - margin - 10) {
      pdf.addPage('landscape');
      currentY = margin;
      // Redraw header - DAYS MUST BE VISIBLE
      // Time header
      pdf.setFillColor(52, 73, 94);
      pdf.rect(margin, currentY, timeColWidth, headerHeight, 'F');
      pdf.rect(margin, currentY, timeColWidth, headerHeight, 'S');
      pdf.setTextColor(255, 255, 255);
      pdf.text('Time', margin + timeColWidth / 2, currentY + 5, { align: 'center' });
      
      // Day headers
      DAYS.forEach((day, index) => {
        const x = margin + timeColWidth + index * dayColWidth;
        pdf.setFillColor(52, 73, 94);
        pdf.rect(x, currentY, dayColWidth, headerHeight, 'F');
        pdf.rect(x, currentY, dayColWidth, headerHeight, 'S');
        pdf.setTextColor(255, 255, 255);
        pdf.text(day.toUpperCase(), x + dayColWidth / 2, currentY + 5, { align: 'center' });
      });
      currentY += headerHeight;
    }

    const isBreak = timeSlot.isBreak;
    
    // Very light alternating row colors
    if (isBreak) {
      pdf.setFillColor(255, 249, 230);
    } else if (rowIndex % 2 === 0) {
      pdf.setFillColor(255, 255, 255);
    } else {
      pdf.setFillColor(248, 249, 250);
    }

    pdf.setDrawColor(209, 213, 219);

    // Time column
    pdf.rect(margin, currentY, timeColWidth, rowHeight, 'F');
    pdf.rect(margin, currentY, timeColWidth, rowHeight, 'S');

    pdf.setTextColor(44, 62, 80);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.text(timeSlot.start, margin + 1, currentY + 5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(127, 140, 141);
    pdf.setFontSize(6);
    pdf.text(timeSlot.end, margin + 1, currentY + 11);

    // Draw cells for each DAY
    DAYS.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + dayIndex * dayColWidth;

      if (isBreak) {
        pdf.setFillColor(255, 249, 230);
        pdf.rect(x, currentY, dayColWidth, rowHeight, 'F');
        pdf.rect(x, currentY, dayColWidth, rowHeight, 'S');
        if (dayIndex === 2) {
          pdf.setTextColor(214, 137, 16);
          pdf.setFontSize(8);
          pdf.setFont('helvetica', 'bold');
          pdf.text('BREAK', x + dayColWidth / 2, currentY + 7, { align: 'center' });
        }
      } else {
        pdf.setFillColor(255, 255, 255);
        pdf.rect(x, currentY, dayColWidth, rowHeight, 'F');
        pdf.rect(x, currentY, dayColWidth, rowHeight, 'S');

        const slotData = sectionSlots.find(
          (slot) => slot.day === day && slot.startTime === timeSlot.start
        );

        if (slotData) {
          // Colored left border
          pdf.setDrawColor(...sectionRgb);
          pdf.setLineWidth(1.5);
          pdf.line(x, currentY, x, currentY + rowHeight);

          // Course code - BOLD
          pdf.setTextColor(44, 62, 80);
          pdf.setFontSize(7);
          pdf.setFont('helvetica', 'bold');
          pdf.text(slotData.course?.code || 'N/A', x + 2, currentY + 5);

          // Course title - smaller font, more space
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(5);
          pdf.setTextColor(52, 73, 94);
          const title = slotData.course?.title || '';
          const truncatedTitle = title.length > 14 ? title.substring(0, 14) + '...' : title;
          pdf.text(truncatedTitle, x + 2, currentY + 9.5);

          // Room number - positioned at bottom
          pdf.setTextColor(52, 152, 219);
          pdf.setFontSize(6);
          pdf.setFont('helvetica', 'bold');
          pdf.text(`Room:${slotData.roomNumber}`, x + 2, currentY + 14);
        }
      }
    });

    currentY += rowHeight;
  });

  // Footer with section info
  pdf.setTextColor(189, 195, 199);
  pdf.setFontSize(6);
  pdf.text(`TeachSphere - ${sectionName} Schedule | ${sectionSlots.length} Total Classes`, pageWidth / 2, pageHeight - 5, { align: 'center' });

  // Save
  pdf.save(`${sectionName}_schedule.pdf`);
};

/**
 * Export Room-specific PDF
 */
export const exportRoomPDF = (routineName, schedule, slots, roomNumber) => {
  const roomSlots = slots.filter(s => s.roomNumber === roomNumber);
  exportSectionPDF(routineName, schedule, roomSlots, `Room ${roomNumber}`);
};

/**
 * Legacy export function (for backward compatibility)
 */
export const exportToPDF = (routineName, timeSlots, slots) => {
  const schedule = timeSlots.length > 0 ? {
    startTime: timeSlots[0]?.start,
    endTime: timeSlots[timeSlots.length - 1]?.end,
  } : {};
  exportSectionPDF(routineName, schedule, slots, 'Routine');
};

// Helper function to convert hex to RGB
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [99, 102, 241];
};
