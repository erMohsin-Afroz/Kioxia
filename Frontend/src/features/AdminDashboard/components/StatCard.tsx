
import React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: string;
  accent: "gold" | "purple" | "blue" | "green";
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  description,
  icon,
  accent,
}) => {
  return (
    <article className={`dashboard-stat-card ${accent}`}>
      <div className="dashboard-stat-top">
        <span className="dashboard-stat-title">{title}</span>
        <span className="dashboard-stat-icon">{icon}</span>
      </div>

      <strong className="dashboard-stat-value">{value}</strong>
      <span className="dashboard-stat-description">{description}</span>
    </article>
  );
};

export default StatCard;
