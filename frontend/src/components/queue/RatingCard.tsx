import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createRating } from '@/services/queue';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';

interface RatingCardProps {
  ticketId: string;
  agentId: string;
  onComplete: () => void;
}

export function RatingCard({ ticketId, agentId, onComplete }: RatingCardProps) {
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      createRating({
        ticketId,
        agentId,
        rating,
        comment: comment || undefined,
      }),
    onSuccess: () => {
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      setTimeout(onComplete, 2000);
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || err.message || 'Failed to submit rating';
      setError(message);
    },
  });

  if (submitted) {
    return (
      <div className="agil-card border-success/40 bg-[color-mix(in_srgb,var(--success)_10%,var(--bg-surface))] p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_15%,transparent)]">
          <Star className="h-6 w-6 fill-[var(--success)] text-[var(--success)]" />
        </div>
        <p className="font-display text-lg font-bold text-success">Thank you for your feedback!</p>
        <p className="mt-1 text-sm text-muted-foreground">Your rating has been submitted</p>
      </div>
    );
  }

  return (
    <div className="agil-card border-primary/30 bg-[color-mix(in_srgb,var(--agil-yellow)_6%,var(--bg-surface))] p-6">
      <div className="text-center">
        <p className="kpi-label">Rate your experience</p>
        <h3 className="mt-2 font-display text-xl font-bold text-foreground">
          How was your service?
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your feedback helps us improve
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-md border border-[color-mix(in_srgb,var(--danger)_35%,transparent)] bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] p-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <div className="mt-5 flex items-center justify-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => { setRating(star); setError(''); }}
            onMouseEnter={() => setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(0)}
            className="transition-transform motion-safe:hover:scale-110"
          >
            <Star
              className={`h-8 w-8 ${
                star <= (hoveredStar || rating)
                  ? 'fill-[var(--agil-yellow)] text-[var(--agil-yellow)]'
                  : 'fill-none text-muted-foreground'
              }`}
            />
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Leave a comment (optional)"
          className="agil-input w-full rounded-md border border-border bg-secondary/40 p-3 text-sm text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
          rows={3}
        />
      </div>

      <Button
        className="mt-4 w-full"
        onClick={() => mutation.mutate()}
        disabled={rating === 0 || mutation.isPending}
      >
        {mutation.isPending ? 'Submitting...' : 'Submit Rating'}
      </Button>
    </div>
  );
}
