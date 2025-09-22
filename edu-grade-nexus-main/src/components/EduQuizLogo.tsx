import graduationCapLogo from "@/assets/graduation-cap-logo.png";

interface EduQuizLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

const EduQuizLogo = ({ size = "md", showText = true }: EduQuizLogoProps) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-12 w-12", 
    lg: "h-16 w-16"
  };

  const textSizeClasses = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-3xl"
  };

  return (
    <div className="flex items-center gap-3">
      <img 
        src={graduationCapLogo} 
        alt="EduQuiz Logo" 
        className={`${sizeClasses[size]} object-contain`}
      />
      {showText && (
        <div className="flex flex-col">
          <h1 className={`font-heading font-bold text-primary ${textSizeClasses[size]}`}>
            EduQuiz
          </h1>
          <p className="text-xs text-muted-foreground -mt-1">
            Smart, Simple, Seamless Assessments
          </p>
        </div>
      )}
    </div>
  );
};

export default EduQuizLogo;