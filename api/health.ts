interface VercelLikeResponse {
  status: (code: number) => {
    json: (payload: unknown) => void;
  };
}

export default function handler(_req: unknown, res: VercelLikeResponse) {
  return res.status(200).json({ ok: true });
}
