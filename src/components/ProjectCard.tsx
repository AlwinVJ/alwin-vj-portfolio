import React from 'react';
import { Github, Globe } from 'lucide-react';
import { ProjectItem } from '../data/projects';
import './ProjectCard.css';

interface ProjectCardProps {
  project: ProjectItem;
  className?: string;
}

const renderFeature = (feature: string) => {
  const match = feature.match(/^\*\*(.*?)\*\*(.*)$/);
  if (match) {
    const [, title, description] = match;
    const isEddie = title.toLowerCase().includes('eddie');
    return (
      <>
        <strong className="font-semibold project-card__heading">
          {isEddie ? (
            <>
              <span className="project-card__category font-bold">Eddie</span>
              {title.replace(/^Eddie/, '')}
            </>
          ) : (
            title
          )}
        </strong>
        {description}
      </>
    );
  }
  return feature;
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, className = '' }) => {
  return (
    <article
      className={`project-card flex flex-col justify-between h-full rounded-lg p-5 sm:p-6 transition-colors duration-200 ${className}`}
    >
      {/* Top Content: Category, Title, Description, and Features */}
      <div className="space-y-3.5">
        <span className="project-card__category inline-block text-[11px] font-semibold tracking-wider uppercase">
          {project.category}
        </span>

        <h3 className="project-card__heading text-sm sm:text-base font-bold leading-snug">
          {project.title}
        </h3>

        <p className="project-card__body text-xs sm:text-[13px] leading-relaxed">
          {project.description}
        </p>

        <div className="space-y-2 pt-1">
          <h4 className="project-card__heading text-[11px] font-semibold uppercase tracking-wider">
            Key Features
          </h4>
          <ul className="project-card__list space-y-1.5 pl-4 list-disc list-outside text-xs sm:text-[13px] leading-relaxed">
            {project.features.map((feature, fIdx) => (
              <li key={fIdx} className="pl-1">
                {renderFeature(feature)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Content: Tech Badges and Icon Links */}
      <div className="project-card__divider mt-6 pt-4 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="project-card__tag px-2 py-0.5 text-[11px] font-mono rounded"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="project-card__muted text-[11px] font-semibold uppercase tracking-wider">
            Links
          </span>
          <div className="flex items-center gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View Source Code for ${project.title}`}
                title="View Source Code"
                className="project-card__link p-1.5 rounded transition-colors"
              >
                <Github size={18} aria-hidden="true" />
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live Demo for ${project.title}`}
                title="Live Demo"
                className="project-card__link p-1.5 rounded transition-colors"
              >
                <Globe size={18} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
