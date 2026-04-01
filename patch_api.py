import os
import glob

api_dir = r"c:\Users\denni\Documents\future-billing\app\api"
files = glob.glob(f"{api_dir}/**/*.ts", recursive=True)

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    changed = False
    for i, line in enumerate(lines):
        if "} catch (err" in line:
            # check if the next lines already have our patch
            if i + 2 < len(lines) and "Authentication failed" in lines[i+2]:
                continue
            
            # Find the line that declares const msg. Usually it's i+1 or i+2
            msg_line_idx = -1
            for j in range(i+1, min(i+5, len(lines))):
                if "const msg =" in lines[j] or "const errorMessage" in lines[j]:
                    msg_line_idx = j
                    break
                    
            if msg_line_idx != -1:
                # Insert our patch right after msg declaration
                patch = """    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }\n"""
                lines.insert(msg_line_idx + 1, patch)
                changed = True
                
    if changed:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.writelines(lines)
        print(f"Patched {filepath}")
