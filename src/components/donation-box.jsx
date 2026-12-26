import React, { useState, useEffect } from "react"
import { useLocation } from "@reach/router"
import { FaHeart } from "react-icons/fa6"

const amounts = {
  monthly: [5, 10, 25, 50, 100, 250],
  "one-time": [25, 50, 100, 150, 250, 500],
}

const currencySymbols = {
  EUR: "€",
  USD: "$",
  BTC: "$",
}

const membershipTiers = {
  5: { level: "bronze", badge: "Bronze membership badge/discord role.", benefit: null },
  10: {
    level: "silver",
    badge: "Silver membership badge/discord role.",
    benefit: "Name on website.",
  },
  25: {
    level: "gold",
    badge: "Gold membership badge/discord role.",
    benefit: "Larger name on website.",
  },
  50: {
    level: "titanium",
    badge: "Titanium membership badge/discord role.",
    benefit: "Link on website.",
  },
  100: {
    level: "platinum",
    badge: "Platinum membership badge/discord role.",
    benefit: "Logo on website.",
  },
  250: {
    level: "diamond",
    badge: "Diamond membership badge/discord role.",
    benefit: "Larger logo on website.",
  },
}

const DonationBox = ({ frequency: propFreq, initialAmount, className = "", compact = false }) => {
  const [frequency, setFrequency] = useState(propFreq || "one-time")
  const [selectedAmount, setSelectedAmount] = useState({
    "one-time": propFreq === "one-time" ? initialAmount : 100,
    monthly: propFreq === "monthly" ? initialAmount : 25,
  })
  const [customAmount, setCustomAmount] = useState(
    propFreq === "one-time" ? initialAmount.toString() : "100",
  )
  const [currency, setCurrency] = useState("EUR")
  const [isCustomAmountValid, setIsCustomAmountValid] = useState(true)

  // Whenever parent props change, override internal state.
  useEffect(() => {
    if (propFreq) {
      setFrequency(propFreq)

      setSelectedAmount(prev => ({
        ...prev,
        [propFreq]: initialAmount,
      }))

      if (propFreq === "one-time") {
        setCustomAmount(initialAmount.toString())
        setIsCustomAmountValid(true)
      }
    }
  }, [propFreq, initialAmount])

  const location = useLocation()
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const freq = params.get("frequency")
    const amt = params.get("amount")

    if (freq === "monthly" || freq === "one-time") {
      setFrequency(freq)
    }

    if (amt) {
      const numAmt = parseInt(amt, 10)
      if (!isNaN(numAmt)) {
        setSelectedAmount(prev => ({
          ...prev,
          [freq || frequency]: numAmt,
        }))
        if ((freq || frequency) === "one-time") {
          setCustomAmount(numAmt.toString())
          setIsCustomAmountValid(true)
        }
      }
    }
  }, [location.search, frequency])

  // When BTC is selected, monthly subscriptions are not supported.
  useEffect(() => {
    if (currency === "BTC" && frequency === "monthly") {
      setFrequency("one-time")
      setSelectedAmount(prev => ({ ...prev, "one-time": amounts["one-time"][0] }))
      setCustomAmount(amounts["one-time"][0].toString())
      setIsCustomAmountValid(true)
    }
  }, [currency, frequency])

  const handlePresetClick = amount => {
    setSelectedAmount(prev => ({
      ...prev,
      [frequency]: amount,
    }))
    if (frequency === "one-time") {
      setCustomAmount(amount) // Fill custom amount in One-time mode
      setIsCustomAmountValid(true) // Ensure button is enabled
    }
  }

  const handleCustomAmountChange = e => {
    const value = e.target.value
    setCustomAmount(value)

    // Validate the custom amount
    const numericValue = parseFloat(value)
    const isValid =
      !isNaN(numericValue) &&
      numericValue >= 1 &&
      numericValue <= 10000 &&
      Number.isInteger(numericValue)
    setIsCustomAmountValid(isValid)
    setSelectedAmount(prev => ({
      ...prev,
      [frequency]: null, // Deselect preset button when custom value is entered
    }))
  }

  // Redirection logic for donation
  const handleDonate = () => {
    const amount = selectedAmount[frequency] || customAmount
    // const prefix = "https://donate.crownengine.org/b";

    if (currency === "BTC") {
      const usdAmount = typeof amount === "number" ? amount : parseInt(amount, 10)
      window.location.href = `/fund/donate-btc?amount_usd=${usdAmount}`
      return
    }

    const prefix = "https://donate.stripe.com"

    if (frequency === "monthly") {
      switch (amount) {
        case 5:
          if (currency === "USD") window.location.href = prefix + "/14kdU78dq8PH8Zq3co"
          else window.location.href = prefix + "/cN22bpbpC3vn6Ri6oy"
          break
        case 10:
          if (currency === "USD") window.location.href = prefix + "/cN2aHV65i3vncbCcN0"
          else window.location.href = prefix + "/bIYaHVgJW9TLcbCeV7"
          break
        case 25:
          if (currency === "USD") window.location.href = prefix + "/28o6rFfFS1nfcbCfZf"
          else window.location.href = prefix + "/5kA8zNbpC8PH1wYcN2"
          break
        case 50:
          if (currency === "USD") window.location.href = prefix + "/fZe7vJdxK9TL3F64gA"
          else window.location.href = prefix + "/9AQ6rFbpCaXPa3u6oH"
          break
        case 100:
          if (currency === "USD") window.location.href = prefix + "/7sI2bp0KY9TLgrS00n"
          else window.location.href = prefix + "/bIYbLZ8dq2rjdfGdRc"
          break
        case 250:
          if (currency === "USD") window.location.href = prefix + "/6oEdU7fFSc1T8Zq5kK"
          else window.location.href = prefix + "/14k9DRgJWea12B24gF"
          break
        default:
          break
      }
    } else if (frequency === "one-time") {
      const amountTimes100 = amount * 100
      if (currency === "USD")
        window.location.href = `${prefix}/3cs4jx65id5Xb7y14b?__prefilled_amount=${amountTimes100}`
      else
        window.location.href = `${prefix}/dR67vJ2T62rj3F69AG?__prefilled_amount=${amountTimes100}`
    }
  }

  const currencySelector = (
    <select
      aria-label="Donation currency"
      className={compact ? "control px-2" : "control"}
      value={currency}
      onChange={e => setCurrency(e.target.value)}
    >
      <option value="EUR">EUR</option>
      <option value="USD">USD</option>
      <option value="BTC">BTC</option>
    </select>
  )

  const inactiveAmount = compact ? "border-ink/10 bg-panel hover:bg-silver-700" : "button-secondary"
  const amountGrid = `grid grid-cols-3 ${compact ? "gap-2 sm:gap-3" : "gap-4"}`

  return (
    <div className={`widget ${compact ? "p-4 sm:p-6" : "p-6"} ${className}`.trim()}>
      <div className={compact ? "mb-5 flex flex-wrap gap-2 sm:gap-3" : "mb-6"}>
        <div className="flex flex-1 overflow-hidden rounded-widget border border-ink/5">
          {["monthly", "one-time"].map(option => (
            <button
              key={option}
              aria-pressed={frequency === option}
              className={`button-segment whitespace-nowrap focus-visible:outline-offset-[-2px] ${
                compact ? "px-1 max-sm:text-small" : ""
              } ${
                frequency === option
                  ? "bg-cool-horizon-600 text-cool-horizon-50"
                  : "bg-cool-horizon-950 text-brand"
              }`}
              onClick={() => setFrequency(option)}
              disabled={currency === "BTC" && option === "monthly"}
            >
              {option === "monthly" ? "Monthly" : "One-time"}
            </button>
          ))}
        </div>
        {compact && currencySelector}
      </div>

      {currency === "BTC" && (
        <div className="mb-4 rounded-widget bg-warning-surface p-2 text-small text-warning">
          Bitcoin donations: amounts are displayed in <strong>USD</strong>. Monthly subscriptions
          are not supported for BTC.
        </div>
      )}

      {/* Preset Amount Buttons */}
      <div className={`${amountGrid} ${compact ? "mb-5" : "mb-6"}`}>
        {amounts[frequency].map(amount => (
          <button
            key={amount}
            aria-pressed={selectedAmount[frequency] === amount}
            className={`button w-full px-1 ${
              selectedAmount[frequency] === amount ? "button-primary" : inactiveAmount
            }`}
            onClick={() => handlePresetClick(amount)}
          >
            {currencySymbols[currency]} {amount}
          </button>
        ))}
      </div>

      {frequency === "monthly" && membershipTiers[selectedAmount.monthly] && (
        <div className="mb-4">
          {/* Title */}
          <h3 className="text-lead text-ink mb-3">
            Become a{" "}
            <span className="font-bold capitalize">
              {membershipTiers[selectedAmount.monthly].level}
            </span>{" "}
            member
          </h3>

          {/* Icon + Benefits */}
          <div className="flex items-start">
            {/* Icon */}
            <img
              src={`/membership-logos/crown-${membershipTiers[selectedAmount.monthly].level}.png`}
              alt={`${membershipTiers[selectedAmount.monthly].level} badge`}
              className="w-20 h-20 flex-shrink-0"
            />

            {/* Benefits List */}
            <ul className="ml-4 text-muted font-semibold space-y-1">
              <li>✓ {membershipTiers[selectedAmount.monthly].badge}</li>
              {membershipTiers[selectedAmount.monthly].benefit && (
                <li>✓ {membershipTiers[selectedAmount.monthly].benefit}</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {!compact && frequency === "one-time" && membershipTiers[selectedAmount.monthly] && (
        <div className="mb-6">
          {/* Title */}
          <h3 className="text-lead text-ink mb-3">
            Donate <span className="font-bold">once</span> today
          </h3>
        </div>
      )}

      {/* Custom Amount and Donate Button for One-time */}
      {frequency === "one-time" && (
        <div className={amountGrid}>
          {/* Custom Amount Field */}
          <div className="relative min-w-0">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 font-semibold text-muted sm:left-4">
              {currencySymbols[currency]}
            </span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Donation amount"
              aria-invalid={!isCustomAmountValid}
              className="control w-full pl-5 pr-1 text-center font-semibold text-brand sm:pl-8 sm:pr-2"
              value={customAmount}
              onChange={handleCustomAmountChange}
            />
          </div>

          {/* Donate Button */}
          <div className="col-span-2">
            <button
              className="button button-primary button-donate w-full"
              disabled={!isCustomAmountValid}
              onClick={handleDonate}
            >
              Donate <FaHeart className="ml-2 inline" aria-hidden="true" />
            </button>
          </div>
          {!isCustomAmountValid && (
            <p role="alert" className="col-span-full text-small text-danger">
              Enter a whole number between 1 and 10,000.
            </p>
          )}
        </div>
      )}

      {/* Donate Button for Monthly */}
      {frequency === "monthly" && (
        <button className="button button-primary button-donate w-full" onClick={handleDonate}>
          Donate Monthly <FaHeart className="ml-2 inline" aria-hidden="true" />
        </button>
      )}

      {!compact && <div className="mt-6 flex justify-end">{currencySelector}</div>}
    </div>
  )
}

export default DonationBox
