import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { sendOtpSms } from "./otpSms.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, phone, code } = await req.json();
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) throw new Error('Configuration missing');
    if (!['send', 'verify'].includes(action) || typeof phone !== 'string' || !/^(?:\+?90|0)?5\d{9}$/.test(phone.replace(/\s/g, ''))) {
      return new Response(JSON.stringify({ success: false, error: 'Geçersiz istek' }), { status: 400, headers: corsHeaders });
    }
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    if (action === 'send') {
      // Normalize phone
      let cleaned = phone.replace(/\s/g, '').replace(/[^0-9+]/g, '');
      if (cleaned.startsWith('+90')) cleaned = cleaned.substring(1);
      if (cleaned.startsWith('0')) cleaned = '9' + cleaned;
      if (!cleaned.startsWith('90')) cleaned = '90' + cleaned;

      // Find specialist by phone - check both specialists and automatic_orders tables
      const phoneVariants = [
        cleaned,
        '+' + cleaned,
        '0' + cleaned.substring(2),
        cleaned.substring(2),
      ];

      let specialistEmail: string | null = null;
      let specialistUserId: string | null = null;

      // First try specialists table
      for (const variant of phoneVariants) {
        const { data } = await supabase
          .from('specialists')
          .select('email, user_id')
          .eq('phone', variant)
          .eq('is_active', true)
          .limit(1);

        if (data && data.length > 0 && data[0].email) {
          specialistEmail = data[0].email;
          specialistUserId = data[0].user_id;
          break;
        }
      }

      // If not found in specialists, try user_profiles (phone stored there)
      if (!specialistEmail) {
        for (const variant of phoneVariants) {
          const { data } = await supabase
            .from('user_profiles')
            .select('user_id, email, role')
            .eq('phone', variant)
            .limit(1);

          if (data && data.length > 0 && data[0].email) {
            // Verify this profile belongs to an active specialist
            const { data: specData } = await supabase
              .from('specialists')
              .select('email, user_id')
              .eq('user_id', data[0].user_id)
              .eq('is_active', true)
              .limit(1);

            if (specData && specData.length > 0) {
              specialistEmail = specData[0].email;
              specialistUserId = specData[0].user_id || data[0].user_id;
              break;
            }
          }
        }
      }

      // If not found in user_profiles, try automatic_orders (customer phone)
      if (!specialistEmail) {
        for (const variant of phoneVariants) {
          const { data } = await supabase
            .from('automatic_orders')
            .select('customer_email, customer_name')
            .eq('customer_phone', variant)
            .eq('is_active', true)
            .limit(1);

          if (data && data.length > 0 && data[0].customer_email) {
            // Verify this email belongs to an active specialist
            const { data: specData } = await supabase
              .from('specialists')
              .select('email, user_id')
              .eq('email', data[0].customer_email)
              .eq('is_active', true)
              .limit(1);

            if (specData && specData.length > 0) {
              specialistEmail = specData[0].email;
              specialistUserId = specData[0].user_id;
              break;
            }
          }
        }
      }

      // Mutable profile email never determines an Auth account.
      // Kayıtlı hesap olup olmadığı dışarıya belli edilmez; aynı yanıt döner, SMS gitmez.
      if (!specialistUserId) {
        return new Response(JSON.stringify({ success: true, message: 'OTP gönderildi' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const { data: authData, error: authError } = await supabase.auth.admin.getUserById(specialistUserId);
      if (authError || !authData?.user?.email || authData.user.id !== specialistUserId) {
        return new Response(JSON.stringify({ success: false, error: 'Hesap doğrulanamadı' }), { status: 200, headers: corsHeaders });
      }
      // Atomic server budget: max 3 challenges per 10 minutes, same phone lock as consumption.
      const otpCode = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
      const { data: issued, error: issueError } = await supabase.rpc('issue_specialist_otp', {
        p_phone: cleaned, p_user_id: specialistUserId, p_code: otpCode,
      });
      if (issueError || issued !== true) return new Response(JSON.stringify({ success: false, error: 'Kod gönderilemedi. Bir süre sonra tekrar deneyin.' }), { status: 200, headers: corsHeaders });

      // Send SMS via injected server transport; never pass service role as caller token
      const smsPhone = '0' + cleaned.substring(2);
      const smsMessage = `Doktorumol giris kodunuz: ${otpCode} (5 dakika gecerli)`;

      await sendOtpSms(smsPhone, smsMessage);

      return new Response(JSON.stringify({ success: true, message: 'OTP gönderildi' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } else if (action === 'verify') {
      // Normalize phone
      let cleaned = phone.replace(/\s/g, '').replace(/[^0-9+]/g, '');
      if (cleaned.startsWith('+90')) cleaned = cleaned.substring(1);
      if (cleaned.startsWith('0')) cleaned = '9' + cleaned;
      if (!cleaned.startsWith('90')) cleaned = '90' + cleaned;

      // Server locks the challenge, counts wrong attempts, and consumes once.
      const { data: boundUserId, error: consumeError } = await supabase.rpc('consume_specialist_otp', {
        p_phone: cleaned, p_code: String(code ?? '').trim(),
      });
      if (consumeError || typeof boundUserId !== 'string') return new Response(JSON.stringify({ success: false, error: 'Geçersiz veya süresi dolmuş kod' }), { status: 200, headers: corsHeaders });
      const { data: authData, error: authError } = await supabase.auth.admin.getUserById(boundUserId);
      if (authError || authData?.user?.id !== boundUserId || !authData.user.email) return new Response(JSON.stringify({ success: false, error: 'Hesap doğrulanamadı' }), { status: 200, headers: corsHeaders });
      const userEmail = authData.user.email;

      // Generate magic link for the user
      const { data: magicData, error: magicError } = await supabase.auth.admin.generateLink({
        type: 'magiclink',
        email: userEmail,
      });

      if (magicError || !magicData) {
        console.error('Magic link generation failed');
        return new Response(JSON.stringify({ success: false, error: 'Oturum oluşturulamadı' }), {
          status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Extract token from the magic link
      const actionLink = magicData.properties?.action_link || '';
      
      return new Response(JSON.stringify({ 
        success: true, 
        email: userEmail,
        action_link: actionLink,
        token_hash: magicData.properties?.hashed_token,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } else {
      return new Response(JSON.stringify({ success: false, error: 'Invalid action' }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

  } catch (error) {
    console.error('OTP operation failed');
    return new Response(JSON.stringify({ error: 'İşlem tamamlanamadı' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
