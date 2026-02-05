export type Insight = {
    id: string;
    date: string;
    content: string;
};

export type ProgressStatus = 'ongoing' | 'completed' | 'paused';
export type TargetType = 'percentage' | 'points' | 'level';

export interface ProgressItem {
    id: string;
    title: string;
    description: string;
    targetType: TargetType;
    currentValue: number;
    targetValue: number;
    status: ProgressStatus;
    insights: Insight[];
}