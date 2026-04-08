import React, { useState, useEffect, useMemo, useRef } from 'react';

/**
 * WallCalendar Component
 * 
 * A visually stunning, fully interactive React calendar inspired by editorial luxury design.
 * Features include:
 * - Hero image panel with seasonal photos
 * - Full month calendar with date range selection
 * - Notes section with lined paper UI
 * - Responsive design for desktop & mobile
 * - Keyboard navigation and animations
 * - Holiday markers and seasonal theming
 */

// ==================== DATE UTILITIES ====================

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
};

const isSameDay = (date1, date2) => {
  return date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear();
};

const isDateInRange = (date, startDate, endDate) => {
  if (!startDate || !endDate) return false;
  return date >= startDate && date <= endDate;
};

// ==================== CONSTANTS ====================

const PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop', // Spring mountain
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&h=1000&fit=crop', // Summer sunset
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=1000&fit=crop'  // Autumn fields
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Hardcoded holidays: [month (0-11), day, name]
const HOLIDAYS = [
  [0, 1, 'New Year'],
  [1, 14, 'Valentine\'s Day'],
  [3, 22, 'Earth Day'],
  [6, 4, 'Independence Day'],
  [9, 31, 'Halloween'],
  [11, 25, 'Christmas']
];

// ==================== SEASONAL UTILITIES ====================

const getSeasonalAccentColor = (month) => {
  // Spring (Mar–May): Sage green
  if (month >= 2 && month <= 4) return '#8FAF8F';
  // Summer (Jun–Aug): Warm amber
  if (month >= 5 && month <= 7) return '#D4A574';
  // Autumn (Sep–Nov): Burnt terracotta
  if (month >= 8 && month <= 10) return '#C4836A';
  // Winter (Dec–Feb): Dusty blue
  return '#7B8FA8';
};

const isHoliday = (day, month) => {
  return HOLIDAYS.some(h => h[0] === month && h[1] === day);
};

const getHolidayName = (day, month) => {
  const holiday = HOLIDAYS.find(h => h[0] === month && h[1] === day);
  return holiday ? holiday[2] : null;
};

// ==================== STYLES ====================

const styles = {
  container: {
    fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    backgroundColor: '#FAF7F2',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative'
  },
  
  // Paper grain overlay
  grainOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    opacity: 0.03,
    backgroundImage: 'url("data:image/svg+xml,%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' /%3E%3C/filter%3E")',
    zIndex: 0
  },
  
  wrapper: {
    position: 'relative',
    zIndex: 1,
    width: '100%'
  },
  
  card: {
    display: 'grid',
    gridTemplateColumns: '40% 1fr',
    gap: 0,
    backgroundColor: '#FFF',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(26, 26, 26, 0.08)',
    overflow: 'hidden',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  
  cardMobile: {
    gridTemplateColumns: '1fr',
    gridAutoRows: 'auto'
  },
  
  // HERO IMAGE PANEL
  heroPanel: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    minHeight: '500px'
  },
  
  heroPanelMobile: {
    minHeight: 'auto',
    aspectRatio: '16 / 9'
  },
  
  heroImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.6s ease-out'
  },
  
  heroImageScaled: {
    transform: 'scale(1.02)'
  },
  
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    background: 'linear-gradient(to bottom, rgba(250, 247, 242, 0) 0%, rgba(250, 247, 242, 0.95) 100%)',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '40px'
  },
  
  heroGradientMobile: {
    padding: '20px',
    height: '50%'
  },
  
  monthOverlay: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '64px',
    fontWeight: 700,
    color: '#1A1A1A',
    letterSpacing: '-0.02em',
    margin: 0
  },
  
  monthOverlayMobile: {
    fontSize: '48px'
  },
  
  cameraButton: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    background: 'rgba(250, 247, 242, 0.9)',
    border: 'none',
    borderRadius: '50%',
    width: '44px',
    height: '44px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    opacity: 0,
    transform: 'scale(0.8)'
  },
  
  cameraButtonHover: {
    opacity: 1,
    transform: 'scale(1)'
  },
  
  paperCurl: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '60px',
    height: '60px',
    pointerEvents: 'none',
    opacity: 0.4
  },
  
  // RIGHT PANEL: CALENDAR + NOTES
  rightPanel: {
    display: 'flex',
    flexDirection: 'column',
    padding: '48px 40px'
  },
  
  rightPanelMobile: {
    padding: '32px 24px'
  },
  
  // CALENDAR SECTION
  calendarSection: {
    marginBottom: '40px'
  },
  
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '32px'
  },
  
  monthYear: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '36px',
    fontWeight: 700,
    color: '#1A1A1A',
    letterSpacing: '-0.02em',
    margin: 0,
    flex: 1
  },
  
  navButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#1A1A1A',
    padding: '8px 16px',
    transition: 'all 0.2s ease',
    opacity: 0.6
  },
  
  navButtonHover: {
    opacity: 1,
    transform: 'scale(1.1)'
  },
  
  weekdayHeader: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
    marginBottom: '16px'
  },
  
  weekday: {
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    textAlign: 'center',
    padding: '8px',
    color: '#8FAF8F'
  },
  
  calendarGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
    animation: 'slideIn 0.4s ease-out'
  },
  
  dateCell: {
    aspectRatio: '1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    cursor: 'pointer',
    position: 'relative',
    fontSize: '16px',
    fontWeight: 500,
    transition: 'all 0.2s ease',
    role: 'button',
    tabIndex: 0
  },
  
  dateCellEmpty: {
    cursor: 'default'
  },
  
  dateCellToday: {
    color: '#1A1A1A',
    border: '2px solid'
  },
  
  dateCellPast: {
    opacity: 0.4,
    color: '#666'
  },
  
  dateCellHover: {
    transform: 'scale(1.05)',
    backgroundColor: 'rgba(139, 175, 143, 0.1)'
  },
  
  dateCellSelected: {
    backgroundColor: '#8FAF8F',
    color: '#FFF',
    fontWeight: 600
  },
  
  dateCellInRange: {
    backgroundColor: 'rgba(139, 175, 143, 0.15)',
    borderRadius: '4px'
  },
  
  dateLabel: {
    position: 'absolute',
    bottom: '4px',
    fontSize: '9px',
    fontWeight: 600,
    letterSpacing: '0.05em'
  },
  
  holidayDot: {
    position: 'absolute',
    bottom: '4px',
    width: '4px',
    height: '4px',
    borderRadius: '50%',
    backgroundColor: 'currentColor'
  },
  
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginBottom: '8px',
    backgroundColor: '#1A1A1A',
    color: '#FFF',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    opacity: 0,
    zIndex: 10
  },
  
  tooltipVisible: {
    opacity: 1
  },
  
  // DATE RANGE BADGE
  dateRangeBadge: {
    display: 'inline-block',
    backgroundColor: 'rgba(139, 175, 143, 0.2)',
    border: '1px solid #8FAF8F',
    borderRadius: '20px',
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#1A1A1A',
    marginBottom: '20px'
  },
  
  // NOTES SECTION
  notesSection: {
    borderTop: '1px solid #E8E3DA',
    paddingTop: '32px'
  },
  
  notesHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '16px'
  },
  
  notesTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '18px',
    fontWeight: 600,
    color: '#1A1A1A',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  
  quillIcon: {
    fontSize: '16px'
  },
  
  notesInput: {
    width: '100%',
    minHeight: '150px',
    padding: '16px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#FFF9F5',
    fontFamily: '"DM Sans", sans-serif',
    fontSize: '14px',
    lineHeight: '1.8',
    color: '#1A1A1A',
    resize: 'vertical',
    backgroundImage: 'linear-gradient(180deg, transparent 24px, #E8E3DA 24px)',
    backgroundSize: '100% 25px',
    transition: 'all 0.2s ease'
  },
  
  notesInputFocus: {
    backgroundColor: '#FFFBF7',
    boxShadow: '0 0 0 2px #8FAF8F'
  },
  
  notesFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '12px'
  },
  
  charCounter: {
    fontSize: '12px',
    color: '#999',
    fontWeight: 500
  },
  
  buttonGroup: {
    display: 'flex',
    gap: '12px'
  },
  
  button: {
    padding: '8px 16px',
    borderRadius: '6px',
    border: 'none',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  
  buttonPrimary: {
    backgroundColor: '#8FAF8F',
    color: '#FFF'
  },
  
  buttonPrimaryHover: {
    backgroundColor: '#7A9A7A',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(139, 175, 143, 0.3)'
  },
  
  buttonSecondary: {
    backgroundColor: '#E8E3DA',
    color: '#1A1A1A'
  },
  
  buttonSecondaryHover: {
    backgroundColor: '#DDD2C5'
  }
};

// ==================== COMPONENT ====================

export default function WallCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3)); // April 2026
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [notes, setNotes] = useState('');
  const [hoveredDate, setHoveredDate] = useState(null);
  const [hoveredHoliday, setHoveredHoliday] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [hoverHero, setHoverHero] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef(null);
  const heroRef = useRef(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const accentColor = getSeasonalAccentColor(month);

  // ==================== EFFECTS ====================

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    return () => document.head.removeChild(link);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const today = new Date();
      const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;
      
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentDate(new Date(year, month - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentDate(new Date(year, month + 1));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setStartDate(null);
        setEndDate(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [month, year]);

  // ==================== COMPUTATIONS ====================

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = new Date();

  const calendarDays = useMemo(() => {
    const days = [];
    
    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  }, [daysInMonth, firstDay]);

  // ==================== HANDLERS ====================

  const handleDateClick = (day) => {
    const selected = new Date(year, month, day);
    
    if (!startDate || (startDate && endDate)) {
      setStartDate(selected);
      setEndDate(null);
    } else {
      if (selected < startDate) {
        setEndDate(startDate);
        setStartDate(selected);
      } else {
        setEndDate(selected);
      }
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
  };

  const handleCycleImage = () => {
    setImageIndex((prev) => (prev + 1) % PRESET_IMAGES.length);
  };

  const handleCopyToClipboard = () => {
    if (!notes.trim()) {
      alert('Notes are empty');
      return;
    }
    
    let text = notes;
    if (startDate && endDate) {
      text = `📅 ${formatDate(startDate)} → ${formatDate(endDate)}\n\n${notes}`;
    }
    
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    });
  };

  const handleClearNotes = () => {
    setNotes('');
  };

  // ==================== RENDER HELPERS ====================

  const renderDateCell = (day) => {
    if (day === null) return null;

    const dateObj = new Date(year, month, day);
    const isToday = isSameDay(dateObj, today);
    const isStart = startDate && isSameDay(dateObj, startDate);
    const isEnd = endDate && isSameDay(dateObj, endDate);
    const inRange = isDateInRange(dateObj, startDate, endDate);
    const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const holiday = isHoliday(day, month);

    let cellStyle = { ...styles.dateCell };
    let backgroundColor = 'transparent';

    if (isStart || isEnd) {
      cellStyle = { ...cellStyle, ...styles.dateCellSelected };
      backgroundColor = accentColor;
    } else if (inRange) {
      cellStyle = { ...cellStyle, ...styles.dateCellInRange };
      backgroundColor = `rgba(${parseInt(accentColor.slice(1, 3), 16)}, ${parseInt(accentColor.slice(3, 5), 16)}, ${parseInt(accentColor.slice(5, 7), 16)}, 0.15)`;
    }

    if (isPast && !isStart && !isEnd) {
      cellStyle = { ...cellStyle, ...styles.dateCellPast };
    }

    if (isToday && !isStart && !isEnd) {
      cellStyle = {
        ...cellStyle,
        ...styles.dateCellToday,
        borderColor: accentColor
      };
    }

    const isHovered = hoveredDate === day;

    return (
      <div
        key={day}
        style={{
          ...cellStyle,
          ...(isHovered && !isStart && !isEnd && styles.dateCellHover),
          backgroundColor: backgroundColor,
          borderColor: backgroundColor
        }}
        onClick={() => handleDateClick(day)}
        onMouseEnter={() => setHoveredDate(day)}
        onMouseLeave={() => setHoveredDate(null)}
        onMouseEnter={() => {
          setHoveredDate(day);
          if (holiday) setHoveredHoliday(day);
        }}
        onMouseLeave={() => {
          setHoveredDate(null);
          setHoveredHoliday(null);
        }}
        role="button"
        tabIndex={0}
      >
        {day}
        {(isStart || isEnd) && (
          <span style={styles.dateLabel}>
            {isStart && !isEnd ? 'Start' : isEnd && !isStart ? 'End' : ''}
          </span>
        )}
        {holiday && (
          <div style={styles.holidayDot} />
        )}
        {hoveredHoliday === day && holiday && (
          <div style={{ ...styles.tooltip, ...styles.tooltipVisible }}>
            {getHolidayName(day, month)}
          </div>
        )}
      </div>
    );
  };

  // ==================== RENDER ====================

  return (
    <div style={styles.container}>
      <div style={styles.grainOverlay} />
      
      <div style={styles.wrapper} ref={containerRef}>
        <div style={{ ...styles.card, ...(isMobile && styles.cardMobile) }}>
          {/* HERO IMAGE PANEL */}
          <div
            style={{
              ...styles.heroPanel,
              ...(isMobile && styles.heroPanelMobile)
            }}
            ref={heroRef}
            onMouseEnter={() => setHoverHero(true)}
            onMouseLeave={() => setHoverHero(false)}
          >
            <img
              src={PRESET_IMAGES[imageIndex]}
              alt={`${MONTH_NAMES[month]} scene`}
              style={{
                ...styles.heroImage,
                ...(hoverHero && styles.heroImageScaled)
              }}
            />
            
            <div
              style={{
                ...styles.heroGradient,
                ...(isMobile && styles.heroGradientMobile)
              }}
            >
              <h2 style={{
                ...styles.monthOverlay,
                ...(isMobile && styles.monthOverlayMobile),
                color: accentColor
              }}>
                {MONTH_NAMES[month]}
              </h2>
            </div>

            <button
              style={{
                ...styles.cameraButton,
                ...(hoverHero && styles.cameraButtonHover)
              }}
              onClick={handleCycleImage}
              title="Change photo"
              aria-label="Change photo"
            >
              📷
            </button>

            {/* Paper curl effect */}
            <svg style={styles.paperCurl} viewBox="0 0 60 60">
              <defs>
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3" />
                </filter>
              </defs>
              <path
                d="M 60 0 Q 50 10, 50 30 Q 50 50, 40 60 L 60 60 Z"
                fill="#1A1A1A"
                opacity="0.1"
                filter="url(#shadow)"
              />
            </svg>
          </div>

          {/* RIGHT PANEL: CALENDAR + NOTES */}
          <div style={{
            ...styles.rightPanel,
            ...(isMobile && styles.rightPanelMobile)
          }}>
            {/* CALENDAR SECTION */}
            <div style={styles.calendarSection}>
              {/* Month/Year Header with Navigation */}
              <div style={styles.headerRow}>
                <button
                  style={{
                    ...styles.navButton,
                    ...(hoveredDate === 'prev' && styles.navButtonHover)
                  }}
                  onClick={handlePrevMonth}
                  onMouseEnter={() => setHoveredDate('prev')}
                  onMouseLeave={() => setHoveredDate(null)}
                  title="Previous month"
                  aria-label="Previous month"
                >
                  ←
                </button>
                <h1 style={{
                  ...styles.monthYear,
                  color: accentColor
                }}>
                  {MONTH_NAMES[month]} {year}
                </h1>
                <button
                  style={{
                    ...styles.navButton,
                    ...(hoveredDate === 'next' && styles.navButtonHover)
                  }}
                  onClick={handleNextMonth}
                  onMouseEnter={() => setHoveredDate('next')}
                  onMouseLeave={() => setHoveredDate(null)}
                  title="Next month"
                  aria-label="Next month"
                >
                  →
                </button>
              </div>

              {/* Weekday Headers */}
              <div style={styles.weekdayHeader}>
                {WEEKDAYS.map((day) => (
                  <div key={day} style={{
                    ...styles.weekday,
                    color: accentColor
                  }}>
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <style>{`
                @keyframes slideIn {
                  from {
                    opacity: 0;
                    transform: translateX(20px);
                  }
                  to {
                    opacity: 1;
                    transform: translateX(0);
                  }
                }
              `}</style>
              <div style={styles.calendarGrid} key={`${year}-${month}`}>
                {calendarDays.map((day, idx) => renderDateCell(day))}
              </div>
            </div>

            {/* Date Range Badge */}
            {startDate && endDate && (
              <div style={styles.dateRangeBadge}>
                📅 {formatDate(startDate)} → {formatDate(endDate)}
              </div>
            )}

            {/* NOTES SECTION */}
            <div style={styles.notesSection}>
              <div style={styles.notesHeader}>
                <h3 style={styles.notesTitle}>
                  <span style={styles.quillIcon}>✎</span>
                  Notes
                </h3>
              </div>

              <textarea
                style={{
                  ...styles.notesInput,
                  borderColor: accentColor
                }}
                placeholder="Add your thoughts, plans, or reminders..."
                value={notes}
                onChange={(e) => setNotes(e.target.value.slice(0, 500))}
                onFocus={(e) => {
                  e.target.style.backgroundColor = '#FFFBF7';
                  e.target.style.boxShadow = `0 0 0 2px ${accentColor}`;
                }}
                onBlur={(e) => {
                  e.target.style.backgroundColor = '#FFF9F5';
                  e.target.style.boxShadow = 'none';
                }}
              />

              <div style={styles.notesFooter}>
                <span style={styles.charCounter}>
                  {notes.length} / 500
                </span>
                <div style={styles.buttonGroup}>
                  <button
                    style={{
                      ...styles.button,
                      ...styles.buttonSecondary
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#DDD2C5';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#E8E3DA';
                    }}
                    onClick={handleClearNotes}
                  >
                    Clear
                  </button>
                  <button
                    style={{
                      ...styles.button,
                      ...styles.buttonPrimary,
                      backgroundColor: accentColor
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = accentColor;
                      e.target.style.opacity = 0.85;
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = `0 8px 20px ${accentColor}40`;
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = accentColor;
                      e.target.style.opacity = 1;
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }}
                    onClick={handleCopyToClipboard}
                  >
                    📋 Copy
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
