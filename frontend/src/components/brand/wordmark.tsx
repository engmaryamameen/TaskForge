import { TaskForgeLogo } from './taskforge-logo';

type WordmarkProps = {
  inverse?: boolean;
  className?: string;
};

export function Wordmark({ className = '' }: WordmarkProps) {
  return <TaskForgeLogo className={className} />;
}
