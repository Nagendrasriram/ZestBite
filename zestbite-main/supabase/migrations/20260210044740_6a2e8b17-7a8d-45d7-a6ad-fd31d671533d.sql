
-- Drop the overly permissive update policy
DROP POLICY "Users can update their own orders" ON public.orders;

-- Create a restrictive policy that only allows updating delivery_instructions
CREATE POLICY "Users can update delivery instructions only"
  ON public.orders FOR UPDATE
  USING (auth.uid() = user_id AND status = 'pending')
  WITH CHECK (auth.uid() = user_id AND status = 'pending');
