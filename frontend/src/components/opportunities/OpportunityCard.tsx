import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../common/Icon';

export interface OpportunityItem {
  type: string;
  title: string;
  org: string;
  place: string;
  deadline: string;
  match: string;
  id?: string;
}

export interface OpportunityCardProps {
  item: OpportunityItem;
  index?: number;
  onClick?: () => void;
  onSave?: (item: OpportunityItem) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  item,
  index = 0,
  onClick,
  onSave,
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate('/details');
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSave) {
      onSave(item);
    }
  };

  const orgInitials = item.org
    .split(' ')
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('');

  return (
    <article className="opportunity-card">
      <div className={`org-mark mark-${index % 4}`}>{orgInitials}</div>
      <button
        type="button"
        className="save"
        aria-label="Save opportunity"
        onClick={handleSave}
      >
        <Icon name="bookmark" size={18} />
      </button>
      <span className="type-badge">{item.type}</span>
      <h3>{item.title}</h3>
      <p>{item.org}</p>
      <div className="meta">
        <span>
          <Icon name="pin" size={15} /> {item.place}
        </span>
        <span>
          <Icon name="clock" size={15} /> {item.deadline}
        </span>
      </div>
      <div className="card-foot">
        <span
          className={
            item.match === 'Review criteria' ? 'match review' : 'match'
          }
        >
          <Icon name="check" size={13} /> {item.match}
        </span>
        <button type="button" onClick={handleCardClick}>
          View details <Icon name="arrow" size={16} />
        </button>
      </div>
    </article>
  );
};
