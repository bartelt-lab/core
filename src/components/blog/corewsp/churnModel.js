// The locked churn network of the paper, with its real weights
// (tests/fixtures/churn_split4/network.npz in the CoreWSP repository). The four
// charge inputs share one weight per unit, so their sum stands in for them.
const clip = (value, low, high) => Math.min(high, Math.max(low, value))
const relu = (value) => (value > 1e-6 ? value : 0)

export const churnForward = ({ plan, voicemail, minutes, calls, service, charge }) => {
  const manyMinutes = (clip(minutes, 13.0000001, 13.1) - 13.0000001) * 10.00001
  const fewCalls = 3 - clip(calls, 2, 3)
  const manyService = clip(service, 3, 4) - 3
  const units = [
    relu(2 * plan + manyMinutes + fewCalls - 2),
    relu(25.000025 * charge - 974.500973 * voicemail - 1850.501852),
    relu(473.083805 * manyService - 8.333342 * charge),
  ]
  const logit = 8.93848 * units[0] + 9.784232 * units[1] + 9.041134 * units[2] - 3.718124
  return { units, percent: 100 / (1 + Math.exp(-logit)) }
}
