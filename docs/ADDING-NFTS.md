# Adding NFTs

The gallery reads `data/nfts.json`. It starts as an empty list. An empty list is correct. The site shows a short note instead of fake pieces.

## Add a piece

1. Open `data/nfts.json`.
2. Put your pieces inside the square brackets. One piece looks like this:

```json
[
  {
    "title": "YOUR TITLE",
    "image": "https://your.image.address/file.png",
    "description": "YOUR DESCRIPTION",
    "url": "https://opensea.io/your-listing",
    "chain": "Base",
    "price": "YOUR PRICE TEXT"
  }
]
```

3. `title` is the name of the piece.
4. `image` is a picture address that starts with `https://`, or a file you commit in the repo. For a file, create a folder `assets/nfts`, put the picture there, and set image to `assets/nfts/your-file.png`.
5. `description` is a sentence about the piece.
6. `url` is the real marketplace page (OpenSea, Zora, or another https listing). The gallery links there. The sale does not happen on KaliMint.
7. `chain` is the network name, such as Base, Ethereum, or Solana.
8. `price` is optional. Leave it out, or write the price text you want people to see. The site does not invent a price.
9. Two pieces need a comma between the closing `}` of the first and the opening `{` of the next. Do not put a comma after the last piece.
10. Save the file, commit, and push to the `main` branch. GitHub Actions publishes the site.

Only list a piece that is really yours and really listed. If the gallery says the list could not be loaded, a comma or a quote is probably out of place. Undo the last edit, or check the file in a JSON checker.
