<script lang="ts">
import {setReturnMsg} from '../setXK852Status';
const bytes = new Uint8Array([0x49, 0x44, 0x33, 0x01]);
</script>

<div>
<h1>Test</h1>
{setReturnMsg(bytes)}
</div>
