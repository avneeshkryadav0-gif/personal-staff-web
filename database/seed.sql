-- Clear old sample rows so the demo starts crisp
truncate table public.tasks restart identity;

insert into public.tasks (category, title, summary, action_label, reasoning, estimated_amount, risk_level, status)
values
  -- 1. FINANCE (Pending + High-Spend Guardrail Demo)
  (
    'Finance',
    'Comcast Internet Bill Increased by $12/mo',
    'Your recurring monthly statement jumped from $68.00 to $80.00. A retention loyalty discount request is drafted and ready to send.',
    'Send Retention Negotiation Email',
    'Detected a 17.6% recurring rate hike over your 6-month baseline; within your autonomous approval profile.',
    12,
    'low',
    'pending'
  ),
  (
    'Finance',
    'Annual Cloud Storage Auto-Renewal ($120.00)',
    'Your 2TB cloud storage plan renews tomorrow for $120.00. Chief recommends downgrading to the $24/yr tier to save $96.00.',
    'Approve $120 Renewal vs Downgrade',
    'Amount ($120.00) exceeds your $50.00 Spend Money guardrail—locked for explicit manual override.',
    120,
    'high',
    'pending'
  ),

  -- 2. TRAVEL (Pending)
  (
    'Travel',
    'Flight UA492 Delayed 3h 15m — Claim $50 Voucher',
    'United Airlines delayed flight UA492 out of SFO by over 3 hours. Your ticket class qualifies for a $50 meal & travel credit.',
    'File Carrier Compensation Claim',
    'Delay exceeds the 180-minute carrier compensation threshold; booking reference #UA492 auto-attached.',
    50,
    'medium',
    'pending'
  ),
  (
    'Travel',
    'Hotel Check-in Window & Airport Transfer',
    'Your Hilton downtown reservation allows mobile key check-in starting at 3:00 PM tomorrow. Late arrival protection is active.',
    'Confirm Mobile Key Check-in',
    'Matched flight arrival timestamp with hotel front-desk policy to prevent room release.',
    0,
    'low',
    'pending'
  ),

  -- 3. INBOX MONITOR / EMAIL (Pending)
  (
    'Email',
    'Urgent Reply Needed: Q4 Architecture Deck (boss@company.com)',
    'Your manager asked whether the Q4 architecture slides will be ready before tomorrow''s 9:30 AM standup.',
    'Send Priority Status Reply',
    'Triggered AI Memory rule: "Always reply to emails from boss@company.com within 1 hour."',
    0,
    'high',
    'pending'
  ),
  (
    'Email',
    'Unsubscribe from 4 Unused SaaS Newsletters',
    'Chief identified 4 promotional digests unopened for 60+ days cluttering your primary inbox.',
    'Batch Unsubscribe & Archive',
    'Zero opens across 18 consecutive deliveries; low-risk inbox hygiene.',
    0,
    'low',
    'pending'
  ),

  -- 4. CALENDAR (Pending)
  (
    'Calendar',
    'Reschedule Dental Root Canal to Thursday 3:30 PM',
    'Dr. Smith''s clinic offered Wednesday 4 PM or Thursday 3:30 PM ($45 insurance co-pay). Chief selected Thursday to avoid your Wednesday sync.',
    'Confirm Thursday 3:30 PM & $45 Co-pay',
    'Applied AI Memory rule ("Prefer Thursday afternoons for medical appointments") and $50 spend limit.',
    45,
    'low',
    'pending'
  ),
  (
    'Calendar',
    'Resolve Overlap: Design Review vs. Investor Sync',
    'Two 30-minute meetings overlap on Friday at 2:00 PM. Chief drafted a polite 30-minute shift to 2:30 PM for the internal Design Review.',
    'Propose 2:30 PM Slot',
    'External investor meeting prioritized over internal recurring sync.',
    0,
    'low',
    'pending'
  ),

  -- 5. ACTIVITY LOG (Already Completed & Dismissed Items)
  (
    'Finance',
    'Duplicate Adobe Creative Cloud Charge Refunded',
    'Flagged a duplicate $54.99 billing entry and secured a full credit back to your card.',
    'Claim $54.99 Refund',
    'Matched identical invoice IDs within a 24-hour billing window.',
    54.99,
    'low',
    'completed'
  ),
  (
    'Travel',
    'Seat Upgrade to Economy Plus (Window)',
    'Auto-selected seat 14A at no extra charge when check-in opened 24 hours prior.',
    'Confirm Window Seat 14A',
    'Applied AI Memory preference for window seats on flights over 2 hours.',
    0,
    'low',
    'completed'
  ),
  (
    'Calendar',
    'Blocked 2-Hour Deep Work Window (Thu Morning)',
    'Protected Thursday 9:00 AM – 11:00 AM from ad-hoc calendar invites before your sprint demo.',
    'Lock Focus Block',
    'Detected 3 consecutive meeting-heavy days and preserved morning focus time.',
    0,
    'low',
    'completed'
  ),
  (
    'Email',
    'Cold Vendor Outreach Pitch',
    'Dismissed unsolicited SaaS sales follow-up from an unknown domain.',
    'Archive Thread',
    'Sender not in contacts and no prior thread history.',
    0,
    'low',
    'dismissed'
  );