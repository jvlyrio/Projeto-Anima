import os
GZ=False
import http.server,socketserver,os,re
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def send_head(self):
        path=self.translate_path(self.path)
        if not os.path.isfile(path): return super().send_head()
        rg=self.headers.get('Range');size=os.path.getsize(path);f=open(path,'rb')
        ctype=self.guess_type(path)
        if '/_blob/' in self.path:
            head=f.read(16);f.seek(0)
            ctype='video/webm' if head.startswith(b'\x1aE\xdf\xa3') else 'video/mp4' if b'ftyp' in head else 'image/webp' if head[8:12]==b'WEBP' else 'image/png' if head.startswith(b'\x89PNG') else 'audio/mpeg' if head[:3]==b'ID3' or head[:2]==b'\xff\xfb' else 'application/octet-stream'
        if rg:
            m=re.match(r'bytes=(\d+)-(\d*)',rg);a=int(m.group(1));b=int(m.group(2)) if m.group(2) else size-1;b=min(b,size-1)
            self.send_response(206);self.send_header('Content-Range',f'bytes {a}-{b}/{size}');self.send_header('Content-Length',str(b-a+1))
            self.send_header('Content-Type',ctype);self.send_header('Accept-Ranges','bytes');self.end_headers();f.seek(a);
            class P:
                def __init__(s,f,n):s.f=f;s.n=n
                def read(s,k=-1):
                    if s.n<=0:return b''
                    d=s.f.read(min(s.n,65536 if k<0 else k));s.n-=len(d);return d
                def close(s):s.f.close()
            return P(f,b-a+1)
        if GZ and 'gzip' in (self.headers.get('Accept-Encoding') or '') and (ctype.startswith('text/') or ctype in ('application/javascript','application/json','image/svg+xml','application/manifest+json')):
            import gzip,io
            d=gzip.compress(f.read(),6);f.close();self.send_response(200);self.send_header('Content-Type',ctype);self.send_header('Content-Encoding','gzip');self.send_header('Content-Length',str(len(d)));self.end_headers();return io.BytesIO(d)
        self.send_response(200);self.send_header('Content-Type',ctype);self.send_header('Content-Length',str(size));self.send_header('Accept-Ranges','bytes');self.end_headers();return f
import sys;os.chdir(sys.argv[1]);GZ=len(sys.argv)>3 and sys.argv[3]=='gz';socketserver.ThreadingTCPServer.allow_reuse_address=True
socketserver.ThreadingTCPServer(('127.0.0.1',int(sys.argv[2])),H).serve_forever()
