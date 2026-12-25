<?php
// Form handler for the static site on cPanel: the Contact and Plan My Safari forms post JSON here
// (client/src/lib/api.ts, static mode) and this script emails the request to the travel team.
// No database: nothing is stored except a short-lived per-visitor counter for rate limiting.

const TO_ADDRESS = 'travel@hakunamatata-tanzania.com';
// Must be an address on this domain, or mail servers may reject or junk the message.
const FROM_ADDRESS = 'website@hakunamatata-tanzania.com';
const FROM_NAME = 'Hakuna Matata Tanzania website';
const MAX_PER_HOUR = 6;
const FORMS = [
    'contact' => 'Contact message',
    'plan-safari' => 'Plan My Safari request',
];

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function invalid(array $fieldErrors): void
{
    reply(400, ['error' => 'Please check the highlighted fields.', 'issues' => ['fieldErrors' => $fieldErrors]]);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    reply(405, ['error' => 'Method not allowed']);
}

$form = $_GET['form'] ?? '';
if (!isset(FORMS[$form])) {
    reply(404, ['error' => 'Unknown form']);
}

$raw = file_get_contents('php://input', false, null, 0, 20000);
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    reply(400, ['error' => 'The form could not be read. Please try again.']);
}

// Honeypot: real visitors never see or fill the "website" field.
if (!empty($data['website'])) {
    reply(200, ['data' => ['message' => 'Thank you. Your message has been sent.', 'estimate' => null]]);
}

// Rate limit per visitor IP (hashed, stored in the system temp folder for an hour).
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bucket = sys_get_temp_dir() . '/hmt-enquiry-' . hash('sha256', $ip . __FILE__);
$now = time();
$hits = array_filter(
    is_file($bucket) ? (array) json_decode((string) file_get_contents($bucket), true) : [],
    fn ($t) => is_int($t) && $t > $now - 3600
);
if (count($hits) >= MAX_PER_HOUR) {
    reply(429, ['error' => 'Too many messages from your connection. Please try again later or email us directly.']);
}

$clean = fn ($v) => trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string) $v));
$oneLine = fn ($v) => preg_replace('/[\r\n]+/', ' ', $clean($v));

$name = $oneLine($data['name'] ?? '');
$email = $oneLine($data['email'] ?? '');
$errors = [];
if ($name === '' || mb_strlen($name) > 120) {
    $errors['name'] = ['Please enter your name.'];
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 200) {
    $errors['email'] = ['Please enter a valid email address.'];
}
if ($form === 'contact') {
    $message = $clean($data['message'] ?? '');
    if (mb_strlen($message) < 10 || mb_strlen($message) > 5000) {
        $errors['message'] = ['Please write at least 10 characters.'];
    }
}
if ($errors) {
    invalid($errors);
}

// Every submitted field, in order, as "Label: value" lines.
$label = fn (string $k) => ucfirst(trim(strtolower(preg_replace('/([a-z])([A-Z])/', '$1 $2', str_replace(['_', '-'], ' ', $k)))));
$lines = [];
foreach ($data as $key => $value) {
    if ($key === 'website' || $value === null || $value === '' || $value === []) {
        continue;
    }
    if (is_bool($value)) {
        $value = $value ? 'Yes' : 'No';
    } elseif (is_array($value)) {
        $value = implode(', ', array_map(fn ($v) => is_scalar($v) ? (string) $v : json_encode($v), $value));
    }
    $text = mb_substr($clean($value), 0, 5000);
    $lines[] = $label((string) $key) . ': ' . (str_contains($text, "\n") ? "\n" . $text : $text);
}

$subject = FORMS[$form] . ' from ' . mb_substr($name, 0, 80);
$body = FORMS[$form] . " sent from hakunamatata-tanzania.com\n"
    . 'Received: ' . gmdate('j M Y, H:i') . " UTC\n\n"
    . implode("\n\n", $lines)
    . "\n\n--\nReply to this email to answer " . $name . ' directly.';

$headers = [
    'From: ' . mb_encode_mimeheader(FROM_NAME, 'UTF-8') . ' <' . FROM_ADDRESS . '>',
    'Reply-To: ' . mb_encode_mimeheader($name, 'UTF-8') . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: hmt-website',
];

$sent = mail(TO_ADDRESS, mb_encode_mimeheader($subject, 'UTF-8'), $body, implode("\r\n", $headers), '-f' . FROM_ADDRESS);
if (!$sent) {
    reply(500, ['error' => 'Sorry, your message could not be sent. Please email ' . TO_ADDRESS . ' or call us.']);
}

$hits[] = $now;
@file_put_contents($bucket, json_encode(array_values($hits)), LOCK_EX);

reply(200, ['data' => [
    'message' => 'Thank you, ' . $name . '. Your message has been sent and our team will reply soon.',
    'estimate' => null,
]]);
