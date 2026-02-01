import React from 'react';
import './CategoryCard.css';

const CategoryCard = ({ title, count, icon, color, bgColor }) => {
  return (
    <div className="category-card" style={{ backgroundColor: bgColor }}>
      <div className="category-icon" style={{ backgroundColor: color }}>
        {icon}
      </div>
      <div className="category-info">
        <h3 className="category-title">{title}</h3>
        <p className="category-count">{count}</p>
      </div>
    </div>
  );
};

export default CategoryCard;
