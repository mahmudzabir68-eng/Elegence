import sys,asyncio,pathlib
sys.path.insert(0,'ad/work/tts')
import edge_tts
lines=[
 'ঘরটা আপনার। তাই সাজটাও হোক আপনার মতো।',
 'আলমারির তাক থেকে রান্নাঘরের ক্যাবিনেট, কিংবা ছোট্ট সোনামণির ঘর।',
 'এলিগেন্সে আমরা আপনার ঘরের মাপে তৈরি করি বোর্ডের আসবাব। সঙ্গে আছে ইন্টেরিয়র ডিজাইন।',
 'পছন্দের ডিজাইনের ছবি পাঠান আমাদের হোয়াটসঅ্যাপে।'
]
async def run():
 for i,line in enumerate(lines):
  file=pathlib.Path(f'ad/work/bn{i}.mp3')
  if file.exists() and file.stat().st_size>1000:continue
  await edge_tts.Communicate(line,'bn-BD-NabanitaNeural',rate='+2%').save(str(file))
  print(i,file.stat().st_size,flush=True)
asyncio.run(run())
