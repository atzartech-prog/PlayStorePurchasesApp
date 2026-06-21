import os
import re
import json

# ==========================================
# CONFIGURATION
# ==========================================
# Ganti path di bawah ini jika lokasi file all paid apps.txt Anda berubah
SOURCE_FILE = r"D:\MASTER  APP\aplikasi android berbayar\all paid apps.txt"
OUTPUT_FILE = "data.js"

print("=" * 60)
print("  GOOGLE PLAY STORE PAID LIBRARY DATABASE UPDATER")
print("=" * 60)

if not os.path.exists(SOURCE_FILE):
    print(f"ERROR: File sumber tidak ditemukan di: {SOURCE_FILE}")
    print("Silakan edit file 'update_data.py' dan perbarui variabel SOURCE_FILE jika lokasinya salah.")
    input("\nTekan Enter untuk keluar...")
    exit(1)

print(f"Membaca data dari: {SOURCE_FILE}")

# Regex patterns
price_pattern = re.compile(r'^Rp\s+\d{1,3}(\.\d{3})*(,\d{2})?$')
date_pattern = re.compile(r'^\d{1,2}\s+[A-Za-z]{3,4}\s+\d{4}$')

status_words = {"Dibatalkan", "Dana dikembalikan"}
button_words = {
    "Laporkan masalah", 
    "Hapus selamanya", 
    "Tampilkan atau sembunyikan dari Koleksiku",
    "Tampilkan atau sembunyikan dari koleksiku"
}

with open(SOURCE_FILE, 'r', encoding='utf-8') as f:
    lines = [line.strip() for line in f.readlines()]

purchases = []
current_purchase = None
pending_titles = []

# Main state-machine parser
for idx, line in enumerate(lines):
    if not line:
        continue
    if date_pattern.match(line):
        if current_purchase:
            current_purchase["date"] = line
        else:
            current_purchase = {"date": line}
        continue
    if price_pattern.match(line):
        if current_purchase:
            current_purchase["price"] = line
        else:
            current_purchase = {"price": line}
        
        clean_titles = []
        status_in_pending = None
        for t in pending_titles:
            if t in status_words:
                status_in_pending = t
            elif t not in clean_titles:
                clean_titles.append(t)
        
        title = clean_titles[-1] if clean_titles else "Unknown Title"
        current_purchase["title"] = title
        if status_in_pending:
            current_purchase["status"] = status_in_pending
        elif "status" not in current_purchase:
            current_purchase["status"] = "Selesai"
            
        current_purchase["buttons"] = []
        purchases.append(current_purchase)
        pending_titles = []
        continue

    if line in status_words:
        if current_purchase and "price" not in current_purchase:
            current_purchase["status"] = line
        elif current_purchase and "price" in current_purchase:
            current_purchase["status"] = line
        else:
            pending_titles.append(line)
        continue
        
    if line in button_words:
        if purchases:
            purchases[-1]["buttons"].append(line)
        continue
        
    if current_purchase and "price" in current_purchase:
        current_purchase = None
    pending_titles.append(line)

# Clean titles
for p in purchases:
    if p["title"].startswith("Anda telah membayar:"):
        p["title"] = "Pembayaran Google Play"

# Exclude 0 Rp items
filtered = [p for p in purchases if p['price'] != 'Rp 0,00']

# Exclude subscriptions, VIP, and Kompas
def should_exclude(title):
    t = title.lower()
    
    # Exclude items with 'vip' or 'kompas'
    if 'vip' in t:
        return True
    if 'kompas' in t:
        return True
        
    sub_keywords = [
        'tahunan', 'bulanan', 'harian', 'mingguan', 
        'monthly', 'weekly', 'yearly', 'daily', 'annual',
        'subscription', 'langganan', 'berlangganan',
        'viu premium', 'joox vip', 'canva pro',
        '100 gb', '200 gb', 'remini pro', 'premium harian', 'premium bulanan', 'premium mingguan', 'premium tahunan',
        'pack harian', 'pack bulanan', 'pack tahunan', 'captions monthly', 'wetv vip', 'wetv premium', 'premium 1 bulan',
        'ads-free for one month', 'month', 'vip 1 bulan', 'vip monthly', '1-month', 'youtube premium'
    ]
    for kw in sub_keywords:
        if kw in t:
            return True
    return False

filtered = [p for p in filtered if not should_exclude(p['title'])]

# Categorization rules
def categorize(item):
    title = item['title'].lower()
    buttons = [b.lower() for b in item['buttons']]
    
    is_book_button = False
    for b in buttons:
        if "hapus selamanya" in b or "koleksiku" in b:
            is_book_button = True
            break
            
    book_keywords = [
        'buku', 'biografi', 'sejarah', 'kitab', 'novel', 'komik', 
        'tafsir', 'hadist', 'hadits', 'shalat', 'tuntunan', 'dzikir', 'wirid', 'amalan', 
        'ratib', 'khotbah', 'hujjah', 'alquran', 'quran', 'tajwid', 'fiqih', 'sholawat', 
        'syarah', 'risalah', 'musthofa', 'nabawiyah', 'nabawi', 'rasulullah', 'syafi\'i',
        'imanmu', 'berfikir', 'tahlil', 'arwah', 'nahdlatul', 'nahdliyyin', 'nahdliyin', 
        'mui', 'majelis', 'islam', 'jannati', 'kubur', 'shahih', 'mabadi', 'ppg', 'ukmppg',
        'tajwid', 'membaca', 'iqro', 'tahsin', 'haji', 'umrah', 'doa-doa', 'doa harian'
    ]
    
    if is_book_button:
        return "Buku"
        
    for kw in book_keywords:
        if kw in title:
            return "Buku"
            
    game_keywords = [
        'game', 'puzzle', 'racing', 'sniper', 'metro', 'emulator', 'gba', 'nes', 'rpg', 
        'adventure', 'simulator', 'arcade', 'chess', 'sudoku', 'run', 'rider', 'fight', 
        'war', 'battle', 'world', 'craft', 'zombie', 'story', 'modded', 'hitman', 'renpy',
        'slither', 'angry birds', 'minecraft', 'terraria', 'lego', 'monopoly', 'tetris',
        'sonic', 'tomb raider', 'gta', 'grand theft auto', 'max payne', 'bully', 'nfs',
        'need for speed', 'asphalt', 'riptide', 'machinarium', 'limbo', 'monument valley',
        'vector', 'fruit ninja', 'cut the rope', 'doodle jump', 'pac-man', 'pacman',
        'rayman', 'badland', 'alto', 'monopoly', 'card game', 'board game', 'dice',
        'cocok tiga', 'rileks puzzle', 'mahjong', 'chameleon', 'thumper', 'dead cells',
        'slay the spire', 'grid autosport', 'farming simulator', 'plague inc', 'stardew',
        'rusty lake', 'cube escape', 'agent a', 'starman', 'framed', 'florence', 'gorogoa',
        'donut county', 'downwell', 'super hexagon', 'geometry dash', 'duet', 'osmos',
        'world of goo', 'aquaria', 'spry fox', 'braid', 'portal', 'half-life', 'plato',
        'mayhem', 'dragon, fly!', 'drastic', 'classicboy', 'epsxe', 'ppsspp', 'retroarch',
        'my boy!', 'john nes', 'john gbc', 'john gba', 'nostalgia.nes', 'fpse', 'fortune',
        'hacker', 'worm', 'crosswords', 'machine', 'hook', 'hotel transylvania', 'lost journey'
    ]
    for kw in game_keywords:
        if kw in title:
            return "Game"
            
    coin_keywords = [
        'coin', 'coins', 'koin', 'diamond', 'diamonds', 'gem', 'gems', 'gold', 'token', 
        'tokens', 'credit', 'credits', 'point', 'points', 'cash', 'donation', 'donasi', 
        'donate', 'support', 'tip', 'tips', 'wetv paid video', 'beer', 'beers', 'pay what you want',
        'pembayaran google play'
    ]
    for kw in coin_keywords:
        if kw in title:
            return "Koin & Hiburan"
            
    design_keywords = [
        'design', 'desain', 'photo', 'foto', 'editor', 'vector', 'draw', 'paint', 'art', 
        'sketch', 'canvas', 'font', 'fonts', 'sticker', 'camera', 'kamera', 'filter', 
        'preset', 'lightroom', 'photoshop', 'collage', 'animasi', 'animation', 'icon pack', 
        'iconpack', 'wallpaper', 'launcher', 'theme', 'tema', 'widget', 'klwp', 'kwgt', 
        'zooper', 'watch face', 'watchface', 'zoetropic', 'path editor', 'win-x launcher',
        'nova launcher', 'smart launcher', 'klwp', 'kwgt', 'wallpapers', 'icon', 'callipro', 
        'calligrapher', 'facetune', 'instant film pack', 'hipster', 'pixels', 'pantai', 'sea',
        'houses', 'garden tools', 'gimp'
    ]
    for kw in design_keywords:
        if kw in title:
            return "Desain & Kreativitas"

    return "Alat & Produktivitas"

# Map additional metadata
for p in filtered:
    p['category'] = categorize(p)
    year_match = re.search(r'\d{4}$', p['date'])
    p['year'] = int(year_match.group()) if year_match else None
    
    clean_price = p['price'].replace('Rp', '').replace('.', '').replace(',00', '').strip()
    try:
        p['price_numeric'] = int(clean_price)
    except ValueError:
        p['price_numeric'] = 0

# Deduplicate items
seen = set()
unique_filtered = []
for p in filtered:
    key = (p['title'], p['price'], p['date'], p['status'])
    if key not in seen:
        seen.add(key)
        unique_filtered.append(p)

# Generate database js file
js_content = f"const purchasesData = {json.dumps(unique_filtered, indent=4, ensure_ascii=False)};"

with open(OUTPUT_FILE, 'w', encoding='utf-8') as out_f:
    out_f.write(js_content)

print(f"\nSUCCESS: Berhasil memperbarui database lokal '{OUTPUT_FILE}'!")
print(f"Total riwayat pembelian sukses & unik tersimpan: {len(unique_filtered)} item.")

# Stats count print
counts = {}
for p in unique_filtered:
    cat = p['category']
    counts[cat] = counts.get(cat, 0) + 1

print("\nRincian Kategori:")
for cat, cnt in counts.items():
    print(f"- {cat}: {cnt}")

print("\nSilakan refresh / buka kembali file 'index.html' untuk melihat pembaruan data.")
print("=" * 60)
input("Tekan Enter untuk menutup jendela...")
