import React, { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../common/Icon';

export interface SearchBoxProps {
  compact?: boolean;
  initialQuery?: string;
  onSearch?: (query: string) => void;
}

export const SearchBox: React.FC<SearchBoxProps> = ({
  compact = false,
  initialQuery = '',
  onSearch,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    } else {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <form
      className={`searchbox ${compact ? 'compact' : ''}`}
      onSubmit={handleSubmit}
    >
      <div className="search-input">
        <Icon name="search" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search scholarships, jobs, internships..."
          aria-label="Search opportunities"
        />
      </div>
      <button type="button" className="location">
        <Icon name="pin" size={18} /> All Pakistan <span>⌄</span>
      </button>
      <button type="submit" className="search-submit">
        Search <Icon name="arrow" size={18} />
      </button>
    </form>
  );
};
