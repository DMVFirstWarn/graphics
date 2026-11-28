name: Update weather graphics
on:
  workflow_dispatch:
  schedule:
    - cron: '0 11,12,16,17,21,22 * * *'
permissions:
  contents: write
  pages: write
  id-token: write
concurrency:
  group: weather-graphics
  cancel-in-progress: false
jobs:
  render:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Select graphic in Eastern Time
        id: select
        env:
          EVENT: ${{ github.event_name }}
        run: |
          hour=$(TZ=America/New_York date +%H)
          if [ "$EVENT" = workflow_dispatch ]; then types='current hourly'; elif [ "$hour" = 07 ] || [ "$hour" = 17 ]; then types=hourly; elif [ "$hour" = 12 ]; then types=current; else types=''; fi
          echo "types=$types" >> "$GITHUB_OUTPUT"
      - uses: actions/setup-node@v4
        if: steps.select.outputs.types != ''
        with:
          node-version: '22'
      - name: Install browser
        if: steps.select.outputs.types != ''
        run: |
          npm install --no-save playwright@1.51.1
          npx playwright install --with-deps chromium
      - name: Generate PNGs
        if: steps.select.outputs.types != ''
        run: node render.cjs ${{ steps.select.outputs.types }}
      - name: Save successful images
        if: steps.select.outputs.types != ''
        run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add public/*.png
          if ! git diff --cached --quiet; then git commit -m 'Update weather graphics'; git push; fi
      - uses: actions/upload-pages-artifact@v3
        if: steps.select.outputs.types != ''
        with:
          path: public
      - uses: actions/deploy-pages@v4
        if: steps.select.outputs.types != ''
