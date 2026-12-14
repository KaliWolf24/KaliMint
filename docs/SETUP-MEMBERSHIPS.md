# Set up PayPal memberships

Membership buttons stay hidden until you add a real plan. Until then the page says "Memberships open soon" and offers an email link. Do not invent a price in the page. The price is whatever you type in `src/config.js`, and PayPal bills whatever you set on the plan.

A PayPal Business account is free. Create the product and the plan while you are logged in at paypal.com (the live site), not in the developer sandbox. The client ID already in `src/config.js` is a live public client ID. Sandbox plan IDs will not match it.

KaliMint never holds the money. PayPal charges the member. You do not paste a PayPal Secret into this repo. The client ID is public. The Secret is not.

## Create the product and the plan

1. Log in at [paypal.com](https://www.paypal.com).
2. If the account is personal, upgrade to Business. PayPal does not charge for the upgrade. Use the profile menu, then account settings, then the upgrade option.
3. Open Subscriptions. These two addresses usually land in the right place:
   - [paypal.com/billing/plans](https://www.paypal.com/billing/plans)
   - [paypal.com/buttons](https://www.paypal.com/buttons) then choose the Smart Subscribe button, then explore subscription features
4. Click **Create Plan**.
5. Enter the product. Name it for what the member actually gets (custom work, a members channel, and so on). This is not an investment product.
6. Enter the plan name and a short description.
7. Set the price you want to charge and the currency. Pick a monthly cycle. Let the plan keep billing until the member cancels. Do not stop it after one month unless that is really what you want.
8. Save the plan and turn the plan on. A plan that is off cannot be subscribed to.
9. Copy the Plan ID. It starts with `P-`.
   - If you do not see it on the plan page, click **Copy code**. In that snippet, find `plan_id`. Copy only the value that starts with `P-`. Do not paste PayPal's whole snippet into the site. KaliMint already has the button.

## Paste it into the site

Open `src/config.js`. `memberships` is an empty list. Add one object per plan:

```js
memberships: [
  {
    name: "YOUR TIER NAME",
    price: "YOUR PRICE TEXT",
    planId: "P-YOURPLANID",
    perks: [
      "A perk you actually include"
    ]
  }
]
```

- `name` is the tier title on the page.
- `price` is the words you want next to it, such as the monthly amount. This text does not set the charge. The PayPal plan does. Make them match.
- `planId` is the `P-` id.
- `perks` is optional. List only what that tier really includes.

Add another object inside the same list for a second tier. Put a comma between objects.

`paypalClientId` is already filled in. Leave it unless the buttons fail. If they fail, the plan and the client ID are probably from different PayPal accounts.

## If the button does not load

1. Open [developer.paypal.com](https://developer.paypal.com/dashboard/applications/live) with the same login.
2. Create a live app (not sandbox) if you do not have one.
3. Copy the **Client ID** only.
4. Paste it into `paypalClientId` in `src/config.js`.
5. Never paste the Secret.

## Telegram invite

After someone subscribes, the page tells them you will email the members-only Telegram invite to the email on their PayPal account.

If you also want the thank-you message to show a link, set `telegramInvite` in `src/config.js` to your `https://t.me/...` invite. Leave it as `""` if you would rather send the invite by email only. A link on the page can be forwarded, so email-only is the tighter choice.

## Publish

Commit `src/config.js` and push to the `main` branch. GitHub Actions updates the site.

Try the button yourself with a plan you are willing to pay, then cancel that subscription in your own PayPal account, before you send people to the page. A live plan charges real money.

People cancel in PayPal, not on KaliMint. Taking a plan off the website does not cancel members who already subscribed. Check PayPal's own help before you change a price. The safe habit is to make a new plan and swap the plan ID.

There is no database on this site. PayPal is the list of subscribers. Use the email on each PayPal subscription when you send the Telegram invite.
