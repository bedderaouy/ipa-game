// voice, place, manner, example word (the letters of the sound in brackets), transcription
var CONS=[
['p',0,'bilabial','stop','[p]en','pen'],['b',1,'bilabial','stop','[b]us','bʌs'],['t',0,'alveolar','stop','[t]ea','tiː'],['d',1,'alveolar','stop','[d]ance','dɑːns'],['k',0,'velar','stop','[c]oat','kəʊt'],['ɡ',1,'velar','stop','[g]ate','ɡeɪt'],
['f',0,'labio-dental','fricative','[f]ive','faɪv'],['v',1,'labio-dental','fricative','[v]an','væn'],['θ',0,'dental','fricative','[th]umb','θʌm'],['ð',1,'dental','fricative','[th]ey','ðeɪ'],['s',0,'alveolar','fricative','[s]oap','səʊp'],['z',1,'alveolar','fricative','[z]ip','zɪp'],['ʃ',0,'post-alveolar','fricative','[sh]oe','ʃuː'],['ʒ',1,'post-alveolar','fricative','trea[s]ure','ˈtreʒə'],['h',0,'glottal','fricative','[h]and','hænd'],
['tʃ',0,'post-alveolar','affricate','[ch]icken','ˈtʃɪkɪn'],['dʒ',1,'post-alveolar','affricate','[j]uice','dʒuːs'],
['m',1,'bilabial','nasal','[m]ilk','mɪlk'],['n',1,'alveolar','nasal','[n]ight','naɪt'],['ŋ',1,'velar','nasal','ki[ng]','kɪŋ'],
['l',1,'alveolar','lateral','[l]eaf','liːf'],['r',1,'post-alveolar','approximant','[r]ain','reɪn'],['j',1,'palatal','approximant','[y]ellow','ˈjeləʊ'],['w',1,'labio-velar','approximant','[w]ater','ˈwɔːtə']
].map(([s,v,p,m,w,i])=>({s,v:v?'voiced':'voiceless',p,m,w,i,id:'c_'+w.replace(/\W/g,'')}));
// height, backness, lips, length
var VOW=[['iː','high','front',0,1,'gr[ee]n','ɡriːn'],['ɪ','high','front',0,0,'f[i]sh','fɪʃ'],['e','mid','front',0,0,'t[e]n','ten'],['æ','low','front',0,0,'bl[a]ck','blæk'],['ʌ','low','central',0,0,'m[o]ther','ˈmʌðə'],['ə','mid','central',0,0,'[a]go','əˈɡəʊ'],['ɜː','mid','central',0,1,'g[ir]l','ɡɜːl'],['uː','high','back',1,1,'bl[ue]','bluː'],['ʊ','high','back',1,0,'g[oo]d','ɡʊd'],['ɔː','mid','back',1,1,'b[a]ll','bɔːl'],['ɒ','low','back',1,0,'cl[o]ck','klɒk'],['ɑː','low','back',0,1,'st[ar]','stɑː']
].map(([s,h,b,r,l,w,i])=>({s,h,b,r:r?'rounded':'unrounded',l:l?'long':'short',w,i,id:'v_'+w.replace(/\W/g,'')}));
